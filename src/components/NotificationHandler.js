// components/NotificationHandler.js
import { useEffect } from "react";
import { onMessage } from "firebase/messaging";
import { messaging } from "../firebase/config";
import { useNavigate } from "react-router-dom";

const NotificationHandler = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("🔔 Notification reçue :", payload);

      const { conversationId, postId } = payload.data || {};

      if (conversationId) {
        navigate(`/messages/${conversationId}`);
      } else if (postId) {
        navigate("/feed"); // ou `/feed/${postId}` si tu veux aller plus loin
      } else {
        alert(`${payload.notification?.title}\n${payload.notification?.body}`);
      }
    });

    return unsubscribe;
  }, [navigate]);

  return null;
};

export default NotificationHandler;
