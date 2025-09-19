import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";

function FIRList() {
  const [firs, setFirs] = useState([]);

  useEffect(() => {
    const fetchFIRs = async () => {
      const querySnapshot = await getDocs(collection(db, "fir"));
      const firList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setFirs(firList);
    };
    fetchFIRs();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>All E-FIRs</h2>
      <ul>
        {firs.map(fir => (
          <li key={fir.id}>
            <strong>{fir.userId}</strong> → {fir.description}  
            <em> ({fir.status})</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default FIRList;
