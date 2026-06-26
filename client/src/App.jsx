import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000");

function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);

  const [message, setMessage] = useState("");
  const [messageList, setMessageList] = useState([]);

  const [onlineUsers, setOnlineUsers] = useState(0);

  const chatBoxRef = useRef(null);

  const joinChat = () => {
    if (username.trim() === "" || room.trim() === "") return;

    socket.emit("join_room", room);
    setJoined(true);
  };

  const sendMessage = () => {
    if (message.trim() === "") return;

    const messageData = {
      username,
      room,
      message,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    socket.emit("send_message", messageData);

    setMessageList((list) => [...list, messageData]);

    setMessage("");
  };

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessageList((list) => [...list, data]);
    });

    socket.on("online_users", (count) => {
      setOnlineUsers(count);
    });

    return () => {
      socket.off("receive_message");
      socket.off("online_users");
    };
  }, []);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop =
        chatBoxRef.current.scrollHeight;
    }
  }, [messageList]);

  if (!joined) {
    return (
      <div className="join-page">
        <div className="join-card">
          <h1>💬 ConnectHub</h1>

          <input
            type="text"
            placeholder="Enter Username"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
          />

          <input
            type="text"
            placeholder="Enter Room Name"
            value={room}
            onChange={(e) =>
              setRoom(e.target.value)
            }
          />

          <button onClick={joinChat}>
            Join Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-page">

      <div className="header">
        <div>
          <h2>💬 Real-Time Chat</h2>
          <p>Room : {room}</p>
        </div>

        <div className="online">
          🟢 {onlineUsers} Online
        </div>
      </div>

      <div
        className="chat-box"
        ref={chatBoxRef}
      >
        {messageList.map((msg, index) => (
          <div
            key={index}
            className={
              msg.username === username
                ? "message own"
                : "message other"
            }
          >
            <div className="bubble">

              {msg.username !== username && (
                <div className="sender">
                  {msg.username}
                </div>
              )}

              <div className="text">
                {msg.message}
              </div>

              <div className="time">
                {msg.time}
              </div>

            </div>
          </div>
        ))}
      </div>

      <div className="input-area">

        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) =>
            setMessage(e.target.value)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
        />

        <button onClick={sendMessage}>
          Send
        </button>

      </div>

    </div>
  );
}

export default App;