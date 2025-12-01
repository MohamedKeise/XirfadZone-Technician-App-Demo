import { doc, updateDoc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase/Config";

export const updateTotalBookings = async () => {
  try {
    const uid = auth.currentUser.uid;
    const docRef = doc(db, "technicians", uid);
    const snapshot = await getDoc(docRef);

    if (snapshot.exists()) {
      const data = snapshot.data();
      const total = 
        (data.pendingBookings || 0) +
        (data.declinedBookings || 0) +
        (data.completedBookings || 0) +
        (data.ongoingBookings || 0);

      await updateDoc(docRef, { totalBookings: total });
    }
  } catch (error) {
    console.log("Failed to update total bookings:", error);
  }
};
