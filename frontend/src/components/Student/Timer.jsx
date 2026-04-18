import React, { useState, useEffect, useRef } from 'react';
import { formatTime } from '../../utils/helpers';

export default function Timer({ durationMinutes, onTimeup }) {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  // Bug 13 fix: track whether onTimeup has already been called
  const hasCalledTimeup = useRef(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      if (!hasCalledTimeup.current) {
        hasCalledTimeup.current = true;
        onTimeup();
      }
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, onTimeup]);

  const isWarning = timeLeft < 300; // Less than 5 minutes
  const isDanger = timeLeft < 60;   // Less than 1 minute

  let timerClass = '';
  if (isDanger) timerClass = 'danger';
  else if (isWarning) timerClass = 'warning';

  return (
    <div className={`timer ${timerClass}`}>
      {formatTime(timeLeft)}
    </div>
  );
}
