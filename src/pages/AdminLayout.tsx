import { useContext } from "react";
import { Header } from "../layouts";
import { useLocation, Outlet, Navigate } from "react-router-dom";
import { GlobalContext } from "../lib/context";
import styles from "./styles.module.css";

const AdminLayout = () => {
  const { auth, loading } = useContext(GlobalContext);
  const { pathname } = useLocation();

  let backgroundColor = "#fff";

  if (pathname === `${process.env.REACT_APP_BASE_URL || ""}`) {
    backgroundColor = "#fcfcfc";
  }

  return !auth && !loading ? (
    <Navigate to={`${process.env.REACT_APP_BASE_URL || ""}/auth/signin`} />
  ) : (
    <>
      <Header />
      <div className={styles.content} style={{ backgroundColor }}>
        <Outlet />
      </div>
    </>
  );
};

export default AdminLayout;
