// src/hooks/usePlantData.js
import { useState, useEffect } from 'react';
import { ref, onValue, off } from 'firebase/database';
import { db } from '../config/firebase';

const usePlantData = (deviceId) => {
    const [data, setData] = useState({
        fr: 0,   // Flow Rate
        pf: 0,   // Pressure Feed (?)
        pwt: 0,  // Product Water TDS
        rf: 0,   // Reject Flow
        rwt: 0,  // Raw Water TDS
        wf: 0,   // Water Flow
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!deviceId) return;

        // Reference to: device_data/DID_001
        const plantRef = ref(db, `device_data/${deviceId}`);

        // Listen for real-time changes
        const unsubscribe = onValue(plantRef, (snapshot) => {
            const val = snapshot.val();
            if (val) {
                // Firebase keys are Case Sensitive. Mapping them to lowercase for easier usage.
                setData({
                    fr: val.FR || 0,
                    pf: val.PF || 0,
                    pwt: val.PWT || 0,
                    rf: val.RF || 0,
                    rwt: val.RWT || 0,
                    wf: val.WF || 0,
                });
            }
            setLoading(false);
        }, (error) => {
            console.error("Firebase Read Error:", error);
            setLoading(false);
        });

        // Cleanup listener when component unmounts
        return () => off(plantRef);
    }, [deviceId]);

    return { data, loading };
};

export default usePlantData;