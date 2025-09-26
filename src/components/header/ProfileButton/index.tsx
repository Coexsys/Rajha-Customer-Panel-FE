import { useContext } from "react";
import { Popover } from "antd";
import { Button } from "../../common";
import { IconCaretDownFilled } from "@tabler/icons-react";
import { GlobalContext } from "../../../lib/context";
import request from "../../../lib/request";

const baseURL =  process.env.REACT_APP_BACKEND_URL === "production"
          ? "https://pm.coexsys.com/cxspsa_bk/api/"
          // : "auth/check",
        : "https://ylot.com/cxspsa_bk/api/";


const ProfileButton = () => {
  const { setAuth, profile, setProfile } = useContext(GlobalContext);

  // const onLogout = () => {
  //   request.clearToken();
  //   setAuth(false);
  //   setProfile({});
  // };

  const onLogout = async () => {
  const token = localStorage.getItem('cxspsa');  
  try {
    // Call backend logout endpoint
    if (token) {
      const response = await fetch(baseURL + 'logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // Optional: Handle response if needed
      if (response.ok) {
        const result = await response.json();
        console.log('Logout successful:', result.message || 'Logged out successfully');
      } else {
        console.warn('Logout request failed, but continuing with local cleanup');
      }
    }
  } catch (error) {
    console.error('Error during logout:', error);
    // Continue with local cleanup even if backend call fails
  } finally {
    // Always perform local cleanup regardless of backend response
    request.clearToken();
    setAuth(false);
    setProfile({});
    localStorage.removeItem("company_logo");
    
    // Optional: Redirect to login page or home page
    // window.location.href = `${process.env.REACT_APP_BASE_URL || ""}/login`;
  }
};

  const content = (
    <div className="d-flex flex-column" style={{ width: 140 }}>
      {/* <Button
        href="#"
        className="px-0! text-left"
        outline={true}
        hasBorder={false}
      >
        Knowledgebase
      </Button>
      <Button
        href="#"
        className="px-0! text-left"
        outline={true}
        hasBorder={false}
      >
        Subscription Info
      </Button>
      <Button
        href="#"
        className="px-0! text-left"
        outline={true}
        hasBorder={false}
      >
        My Login History
      </Button> */}
      <Button
        onClick={onLogout}
        className="px-0! text-left"
        outline={true}
        hasBorder={false}
      >
        Logout
      </Button>
    </div>
  );

  return (
    <Popover content={content} trigger="click" placement="bottomRight">
      <div className="d-flex items-center gap-1 py-2 pl-2">
        <div className="cursor-pointer">{profile.full_name}</div>
        <IconCaretDownFilled size={16} color="#666" />
      </div>
    </Popover>
  );
};

export { ProfileButton };
