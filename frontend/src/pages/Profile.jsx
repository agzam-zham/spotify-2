import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function Profile() {
  const { user } = useContext(AuthContext);

  return (
    <main className="content-container">
      <div className="profile-container">
        <h1 className="profile-title">Мой профиль</h1>
        <div className="card profile-card">
          <h3>Информация аккаунта</h3>
          <p><strong>Email:</strong> {user?.email}</p>
          <p className="profile-status">✓ Аккаунт активен</p>
        </div>
      </div>
    </main>
  );
}

export default Profile;
