export default function SubmitSuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30">
            <svg
              className="h-8 w-8 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Report Submitted Successfully
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Your report has been received and is pending review. It will be published on the map
          once verified by our team.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-500 mb-8">
          Your submission is completely anonymous. No personal information has been stored.
        </p>
        <a
          href="/"
          className="inline-block px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
        >
          Return to Map
        </a>
      </div>
    </div>
  );
}
