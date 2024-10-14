import { Space, Flex, Button } from "antd";
import OTP from "antd/es/input/OTP";
import { Link } from "react-router-dom";
import styles from "./styles.module.css";

const OTPUI = () => {
  return (
    <Space direction="vertical" size="large" className={styles.side}>
      <Space direction="vertical" size="small" className={styles.main}>
        <img src="/images/header_logo.png" alt="logo" className={styles.logo} />
        <p className={styles.leading}>
          Enter your OTP Code from your registered email
        </p>
        <OTP size="large" />
      </Space>

      <Flex justify="end">
        <Button>Proceed to SignIn</Button>
      </Flex>

      <Flex justify="center" gap={8} className={styles.footer}>
        <Link to="#">Password Help</Link>|
        <Link to={`${process.env.REACT_APP_BASE_URL || ""}/auth/signup`}>
          SignUp
        </Link>
      </Flex>
    </Space>
  );
};

export default OTPUI;
