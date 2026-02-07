import GoalForm from '@/components/GoalForm';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Gemini Life Agent
          </h1>
          <p className="text-xl text-gray-600">
            Your AI-powered 30-day goal execution planner
          </p>
        </div>
        
        <GoalForm />
        
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Powered by Gemini AI • Built for autonomous planning</p>
        </div>
      </div>
    </main>
  );
}
