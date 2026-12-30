import { Route, Routes } from "react-router";
import ChatListContainer from "./components/ChatListContainer";
import ChatMessageContainer from "./components/ChatMessageContainer";
import ProtectedRoute from "./Pages/ProtectedRoute ";
import Login from "./Pages/Login";
import HomePgae from "./Pages/HomePgae";
import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* <Route path="/a" element={<ChatMessageContainer />} /> */}
      <Route element={<ProtectedRoute />}>
        <Route path="/">
          <Route index element={<HomePgae />} />
          <Route
            path="chat/:userId"
            element={<ChatMessageContainer isGroupSelected={false} />}
          />
          <Route
            path="room/:roomId"
            element={<ChatMessageContainer isGroupSelected={true} />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
