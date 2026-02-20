import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Success from "./pages/Success";
import ChatPage from "./pages/ChatPage";
import GmailPage from "./pages/GmailPage";
import AppLayout from "./components/layout/AppLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/drive"
          element={
            <AppLayout>
              <Success />
            </AppLayout>
          }
        />
        <Route
          path="/gmail"
          element={
            <AppLayout>
              <GmailPage />
            </AppLayout>
          }
        />
        <Route
          path="/chat"
          element={
            <AppLayout>
              <ChatPage />
            </AppLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
