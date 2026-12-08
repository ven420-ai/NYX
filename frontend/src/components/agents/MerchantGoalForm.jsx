import { useState } from 'react';
import { Sparkles, Play } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';

const PRESET_GOALS = [
  'Increase monthly revenue by 20% and reduce failed payments.',
  'Maximize failed UPI and wallet payment recovery while protecting profit margins.',
  'Re-engage 30-day inactive customers and expand average order value across loyal accounts.',
];

export default function MerchantGoalForm({
  onSubmit,
  loading = false,
  initialGoal = 'Increase monthly revenue by 20% and reduce failed payments.',
}) {
  const [goal, setGoal] = useState(initialGoal);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = goal.trim();
    if (!trimmed) {
      setValidationError('Please enter a merchant business objective for NYX to analyze.');
      return;
    }
    setValidationError('');
    onSubmit?.(trimmed);
  };

  return (
    <Card
      title="Run NYX Intelligence"
      subtitle="Submit a strategic merchant objective to orchestrate all specialized AI agents (POST /agents/run)"
      icon={Sparkles}
      className="border-[#C3A16A]/45"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="nyx-merchant-goal"
            className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#49372B] mb-2"
          >
            Merchant Strategic Goal
          </label>
          <textarea
            id="nyx-merchant-goal"
            rows={3}
            value={goal}
            onChange={(e) => {
              setGoal(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="e.g., Increase monthly revenue by 20% and reduce failed payments."
            className="w-full rounded-xl bg-[#F5F0E8]/75 border border-[#E5DCCE] px-4 py-3 text-sm text-[#211914] placeholder-[#807568] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9] transition-colors resize-y"
          />
          {validationError && (
            <p className="text-xs text-[#A85E52] mt-1.5 font-medium">
              {validationError}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#807568] mr-1">
              Quick goals:
            </span>
            {PRESET_GOALS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setGoal(preset);
                  setValidationError('');
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#F5F0E8] hover:bg-[#E9D8B8]/65 text-[#49372B] border border-[#E5DCCE] transition-colors cursor-pointer text-left"
              >
                {preset.length > 48 ? `${preset.slice(0, 48)}…` : preset}
              </button>
            ))}
          </div>

          <Button
            type="submit"
            variant="gold"
            size="md"
            icon={Play}
            loading={loading}
          >
            {loading ? 'Running NYX Agents…' : 'Run NYX'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
