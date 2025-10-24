const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");
admin.initializeApp();

exports.sendTaskReminders = onSchedule("every 30 minutes", async (event) => {
  const now = new Date();

  // 1. Récupérer les tâches actives à rappeler (non terminées)
  const tasksSnap = await admin.firestore()
    .collection("tasks")
    .where("reminderActive", "==", true)
    .where("doneBy", "==", null) // ✅ Ne pas rappeler si terminée
    .where("nextReminderAt", "<=", now)
    .get();

  if (tasksSnap.empty) {
    console.log("✅ Aucune tâche à rappeler.");
    return null;
  }

// 2. Récupérer les utilisateurs ayant le rôle "employe" ou "admin"
const usersSnap = await admin.firestore()
  .collection("users")
  .where("role", "in", ["admin", "employe"])
  .get();

if (usersSnap.empty) {
  console.log("⚠️ Aucun utilisateur avec rôle admin ou employe trouvé.");
  return null;
}

const userIds = usersSnap.docs.map(doc => doc.id);

// 3. Récupérer leurs tokens FCM
const tokensSnap = await admin.firestore()
  .collection("fcmTokens")
  .where(admin.firestore.FieldPath.documentId(), "in", userIds)
  .get();

const tokens = tokensSnap.docs.map(doc => doc.data().token).filter(Boolean);
console.log("🎯 Tokens récupérés :", tokens);


if (tokens.length === 0) {
  console.log("⚠️ Aucun token FCM trouvé pour les utilisateurs.");
  return null;
}

  // 4. Envoyer les notifications pour chaque tâche à rappeler
  for (const taskDoc of tasksSnap.docs) {
    const task = taskDoc.data();

    const dueDate = task.dueDate?.toDate ? task.dueDate.toDate() : new Date(task.dueDate);
    const reminderTitle = `🔔 Rappel : ${task.title}`;
    const reminderBody = `Échéance : ${dueDate.toLocaleString()}`;

    // Envoi notification
    try {
      await admin.messaging().sendEachForMulticast({
        tokens,
        notification: {
          title: reminderTitle,
          body: reminderBody,
        },
        data: {
          taskId: taskDoc.id,
        },
      });
    } catch (error) {
      console.error("❌ Erreur d'envoi FCM :", error);
    }
    

    // Prochain rappel = maintenant + fréquence (en heures)
    const frequencyInMs = (task.reminderFrequency || 60) * 60 * 1000;
    const nextReminder = new Date(now.getTime() + frequencyInMs);

    // Mise à jour de la tâche
    await taskDoc.ref.update({
      nextReminderAt: nextReminder,
      timesReminded: admin.firestore.FieldValue.increment(1), // ✅ compteur de rappels
    });

    console.log(`📤 Rappel envoyé pour la tâche "${task.title}"`);
  }

  console.log("✅ Tous les rappels ont été envoyés.");
  return null;
});

exports.notifyTaskCreated = onDocumentCreated("tasks/{taskId}", async (event) => {
  const snap = event.data;
  const task = snap.data();

  if (!task.tenantId) {
    console.log("⚠️ Tâche sans tenantId, notification ignorée.");
    return null;
  }

  const usersSnap = await admin.firestore()
    .collection("users")
    .where("tenantId", "==", task.tenantId)
    .where("role", "in", ["admin", "employe"])
    .get();

  if (usersSnap.empty) {
    console.log("⚠️ Aucun utilisateur trouvé pour ce tenant.");
    return null;
  }

  const userIds = usersSnap.docs.map(doc => doc.id);

  const tokensSnap = await admin.firestore()
    .collection("fcmTokens")
    .where(admin.firestore.FieldPath.documentId(), "in", userIds)
    .get();

  const tokens = tokensSnap.docs.map(doc => doc.data().token).filter(Boolean);

  if (tokens.length === 0) {
    console.log("⚠️ Aucun token trouvé pour envoi de notification.");
    return null;
  }

  const message = {
    tokens,
    notification: {
      title: "🆕 Nouvelle tâche ajoutée",
      body: `${task.title} vient d'être créée`,
    },
    data: {
      taskId: event.params.taskId,
    },
  };

  try {
    const response = await admin.messaging().sendEachForMulticast(message);
    console.log(`📣 ${response.successCount} notifications envoyées.`);
  } catch (error) {
    console.error("❌ Erreur lors de l'envoi des notifications :", error);
  }

  return null;
});



exports.notifyTaskCompleted = onDocumentUpdated("tasks/{taskId}", async (event) => {
  const before = event.data.before.data();
  const after = event.data.after.data();

  if (!before.doneBy && after.doneBy) {
    const taskId = event.params.taskId;
    const tenantId = after.tenantId;

    if (!tenantId) {
      console.log("⚠️ Tâche complétée sans tenantId.");
      return null;
    }

    const usersSnap = await admin.firestore()
      .collection("users")
      .where("tenantId", "==", tenantId)
      .where("role", "in", ["admin", "employe"])
      .get();

    if (usersSnap.empty) {
      console.log("⚠️ Aucun utilisateur trouvé pour notification de tâche effectuée.");
      return null;
    }

    const userIds = usersSnap.docs.map(doc => doc.id);

    const tokensSnap = await admin.firestore()
      .collection("fcmTokens")
      .where(admin.firestore.FieldPath.documentId(), "in", userIds)
      .get();

    const tokens = tokensSnap.docs.map(doc => doc.data().token).filter(Boolean);

    if (tokens.length === 0) {
      console.log("⚠️ Aucun token FCM trouvé.");
      return null;
    }

    const message = {
      tokens,
      notification: {
        title: "✅ Tâche effectuée",
        body: `${after.doneBy} a terminé la tâche "${after.title}"`,
      },
      data: {
        taskId,
      },
    };

    try {
      const response = await admin.messaging().sendEachForMulticast(message);
      console.log(`📣 ${response.successCount} notifications de tâche effectuée envoyées.`);
    } catch (error) {
      console.error("❌ Erreur lors de l'envoi de la notification de tâche effectuée :", error);
    }
  }

  return null;
});

exports.notifyMessageReceived = onDocumentCreated("conversations/{conversationId}/messages/{messageId}", async (event) => {
  const snap = event.data;
  const message = snap.data();
  const { senderId, text } = message;

  const [uid1, uid2] = event.params.conversationId.split("_");
  const receiverId = senderId === uid1 ? uid2 : uid1;

  const tokenDoc = await admin.firestore()
    .collection("fcmTokens")
    .doc(receiverId)
    .get();

  const token = tokenDoc.exists ? tokenDoc.data().token : null;
  if (!token) {
    console.log("⚠️ Aucun token FCM pour l'utilisateur ciblé.");
    return null;
  }

  const senderDoc = await admin.firestore().collection("users").doc(senderId).get();
  const senderName = senderDoc.exists ? senderDoc.data().displayName : "Quelqu'un";

  const messageData = {
    notification: {
      title: `💬 Nouveau message de ${senderName}`,
      body: text.slice(0, 100),
    },
    token,
    data: {
      senderId,
      conversationId: event.params.conversationId,
    },
  };

  try {
    await admin.messaging().send(messageData);
    console.log("📨 Notification de message envoyée.");
  } catch (error) {
    console.error("❌ Erreur envoi notif message :", error);
  }

  return null;
});
