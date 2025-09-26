import { useContext } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { Header } from "../layouts";
import { HardNavigate } from "./HardNavigate";
import Loading from "./Loading";
import { GlobalContext } from "../lib/context";

const AdminLayout = () => {
  const { auth, loading } = useContext(GlobalContext);

  return loading ? (
    <Loading />
  ) : auth ? (
    <>
      <Header />
      <Outlet />
    </>
  ) : process.env.REACT_APP_ENV === "production" ? (
    <HardNavigate to="/cxspsa/auth/signin" />
  ) : (
    <HardNavigate to="https://ylot.com/cxspsa/auth/signin" />

    // <Navigate to="https://ylot.com/cxspsa/auth/signin" />
  );
};

export default AdminLayout;
