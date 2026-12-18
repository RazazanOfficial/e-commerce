import "@/styles/globals.css";
import { ToastContainer } from "react-toastify";
import { UserProvider } from "@/context/UserContext";
import ReduxProvider from "@/redux/ReduxProvider";
import LayoutWrapper from "@/components/LayoutWrapper";

export const metadata = {
  title: "فروشگاه عصر دیجیتال",
  description: "سایت رسمی فروشگاه عصر دیجیتال",
  keywords: "فروشگاه, عصر دیجیتال, فروشگاه عصر دیجیتال",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="antialiased bg-slate-100 min-h-screen">
        <ReduxProvider>
          <UserProvider>
            <LayoutWrapper>
              {children}
            </LayoutWrapper>
            <ToastContainer />
          </UserProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
