import { Logo } from '../ui/Logo.jsx';

// The frame of the pages without a login: the logo on one side, the form on the other.
export function LoginLayout({ children }) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <div className="border-b-8 border-double border-zari bg-white px-6 py-6 lg:grid lg:w-1/2 lg:place-items-center lg:border-r-8 lg:border-b-0 lg:p-14">
        <Logo className="mx-auto h-40 lg:h-112" />
      </div>
      <main className="grid flex-1 place-items-start px-6 py-8 lg:place-items-center">
        <div className="w-full max-w-sm justify-self-center">{children}</div>
      </main>
    </div>
  );
}
