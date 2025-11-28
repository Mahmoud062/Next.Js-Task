import { Roboto ,ABeeZee} from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";

import NavBar from "@/components/navbar";
import BootstrapClient from "@/components/BootstrapClient";

const myFont = ABeeZee({
  subsets: ["latin"],
  weight: "400",
});

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${myFont.className}`}>
        <NavBar />
        <div className="container mt-2">{children}</div>
        <BootstrapClient />
      </body>
    </html>
  );
}
