import { db } from "../firebase/config";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";

export async function getAllStock() {
  const querySnapshot = await getDocs(collection(db, "stocks"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function addProductToStock(product) {
    await addDoc(collection(db, "stocks"), {
      ...product,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }