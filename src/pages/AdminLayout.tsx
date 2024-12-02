import { useContext } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "../layouts";
import { Navigate } from "./Navigate";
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
  ) : (
    <Navigate to="/cxspsa/auth/signin" />
  );
};

export default AdminLayout;
