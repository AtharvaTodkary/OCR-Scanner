import React from "react";
import { Layout, Typography } from "antd";

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const AppLayout = ({ children }) => {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      
      {/* Header */}
      <Header
        style={{
          background: "#001529",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Title level={3} style={{ color: "white", margin: 0 }}>
          📄 OCR Document Scanner
        </Title>
      </Header>

      {/* Content */}
      <Content
        style={{
          padding: "40px 20px",
          background: "#f5f5f5",
          flex: 1,
        }}
      >
        {children}
      </Content>

      {/* Footer */}
      <Footer
        style={{
          textAlign: "center",
          background: "#001529",
          color: "white",
        }}
      >
        OCR Scanner © {new Date().getFullYear()} | Built with React + Express + Python
      </Footer>

    </Layout>
  );
};

export default AppLayout;