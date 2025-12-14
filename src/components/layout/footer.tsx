export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 py-6">
      <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
        <div className="text-gray-500 dark:text-gray-400">
          <p>
            &copy; {currentYear} <span className="font-semibold text-gray-900 dark:text-gray-100">ASCII Technologies</span>. All rights reserved.
          </p>
        </div>

        <div className="flex gap-6 text-gray-500 dark:text-gray-400">
          <span className="hover:text-blue-600 cursor-pointer transition-colors">Privacy Policy</span>
          <span className="hover:text-blue-600 cursor-pointer transition-colors">Terms of Service</span>
        </div>
      </div>
    </footer>
  );
}
