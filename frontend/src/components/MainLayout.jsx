import Sidebar from "./Sidebar";

const MainLayout = ({ children }) => {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }} className="bg-linear-to-br from-gray-900 via-purple-900 to-gray-900">
      <Sidebar />

      <div style={{ flex: 1, padding: "20px" }}>
        {children}
      </div>
    </div>
  );
};

export default MainLayout;
