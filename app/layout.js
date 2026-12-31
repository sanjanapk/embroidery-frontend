import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ErrorProvider } from '@/context/ErrorContext';

export const metadata = {
  title: 'LSP | Embroidery Production',
  description: 'Embroidery factory production, billing and planning',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <ErrorProvider>{children}</ErrorProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
