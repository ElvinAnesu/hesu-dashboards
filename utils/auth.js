import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

export const signOut = () => {
  // Remove the user cookie
  Cookies.remove('user');
  // Redirect to login page (this will be handled by the middleware)
  window.location.href = '/';
}; 