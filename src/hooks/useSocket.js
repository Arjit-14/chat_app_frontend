import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const useSocket = (token) => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) return;

    const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
    const newSocket = io(API_URL, {
      auth: { token },
    });

    setSocket(newSocket);

    return () => newSocket.disconnect();
  }, [token]);

  return socket;
};

export default useSocket;