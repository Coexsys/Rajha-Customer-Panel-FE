import { Link } from "react-router-dom";
import { useEffect } from "react";
import styles from "./styles.module.css";

const Navbar = () => {
  
  // Notify that navbar is loaded
  useEffect(() => {
    console.log('📢 Navbar: Component loaded');
    window.dispatchEvent(new CustomEvent('navbarLoaded'));
  }, []);

  return (
    <div className={styles["navbar"]} data-driver="navbar">
      <div className="d-flex items-center gap-2 py-1 font-12 container">
        <Link to="/navigation" className="nav-item" data-driver="nav-home">
        <img src={`${process.env.REACT_APP_BASE_URL || ""}/icons/icon-home.svg`}  width="16" />
          Home
        </Link>
        <Link to="/collaboration" className="nav-item" data-driver="nav-collaboration">
          <img src={`${process.env.REACT_APP_BASE_URL || ""}/icons/team_collaboration.svg`} alt="" width="16" />
          Collaboration
        </Link>
        <Link to="/requirements" className="nav-item" data-driver="nav-requirements">
          <img src={`${process.env.REACT_APP_BASE_URL || ""}/icons/icon-scope.svg`} alt="" width="16" />
          Requirements
        </Link>
        <Link to="/assumptions" className="nav-item" data-driver="nav-assumptions">
          <img src={`${process.env.REACT_APP_BASE_URL || ""}/icons/icon-assumptions.svg`} alt="" width="16" />
          Assumptions
        </Link>
        <Link to="/project_documents" className="nav-item" data-driver="nav-documents">
          <img src={`${process.env.REACT_APP_BASE_URL || ""}/icons/icon-documents.svg`} alt="" width="16" />
          Project Documents
        </Link>
      </div>
    </div>
  );
};

export default Navbar;