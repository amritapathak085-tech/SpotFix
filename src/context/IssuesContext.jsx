import { createContext, useContext, useState } from 'react';
import { INITIAL_SAMPLE_ISSUES } from '../data/sampleIssues';

const IssuesContext = createContext(null);

function formatNowShort() {
  const now = new Date();
  return now.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function IssuesProvider({ children }) {
  const [issues, setIssues] = useState(INITIAL_SAMPLE_ISSUES);

  const addIssue = (payload) => {
    const nextNumber = 2049 + (issues.length - INITIAL_SAMPLE_ISSUES.length);
    const id = `SF-${nextNumber}`;
    const newIssue = {
      id,
      title: payload.title.trim(),
      category: payload.category,
      status: 'Reported',
      priority: payload.priority,
      district: payload.district,
      address: payload.address.trim(),
      coordinates: payload.coordinates || { x: 52, y: 46 },
      reportedAt: new Date().toISOString(),
      reportedRelative: 'Just now',
      reporterName: payload.reporterName.trim() || 'Community Member',
      assignedCrew: 'Unassigned',
      slaHours:
        payload.priority === 'Critical'
          ? 24
          : payload.priority === 'High'
            ? 48
            : 72,
      upvotes: 1,
      upvotedByUser: true,
      imageUrl: payload.imageUrl || '',
      description: payload.description.trim(),
      timeline: [
        {
          stage: 'Reported',
          timestamp: formatNowShort(),
          actor: `Citizen Intake (${payload.reporterName.trim() || 'Community Member'})`,
          note: 'Submitted via SpotFix web portal (sample session record).',
        },
      ],
      comments: [],
    };

    setIssues((prev) => [newIssue, ...prev]);
    return newIssue;
  };

  const toggleUpvote = (issueId) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        const nextUpvoted = !issue.upvotedByUser;
        return {
          ...issue,
          upvotedByUser: nextUpvoted,
          upvotes: nextUpvoted ? issue.upvotes + 1 : Math.max(0, issue.upvotes - 1),
        };
      })
    );
  };

  const addComment = (issueId, author, text) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        const newComment = {
          id: `c-${Date.now()}`,
          author: author.trim() || 'Local Resident',
          role: 'Community Member',
          timestamp: 'Just now',
          text: cleanText,
        };
        return {
          ...issue,
          comments: [...issue.comments, newComment],
        };
      })
    );
  };

  const updateIssueAdmin = (issueId, updates) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        const nextStatus = updates.status ?? issue.status;
        const nextCrew = updates.assignedCrew ?? issue.assignedCrew;
        const nextPriority = updates.priority ?? issue.priority;

        const statusChanged = nextStatus !== issue.status;
        const crewChanged = nextCrew !== issue.assignedCrew;
        const noteText =
          updates.note?.trim() ||
          (statusChanged
            ? `Status updated to ${nextStatus}${nextCrew !== 'Unassigned' ? ` · Crew: ${nextCrew}` : ''}.`
            : crewChanged
              ? `Assigned to ${nextCrew}.`
              : '');

        const shouldAppendTimeline = statusChanged || crewChanged || Boolean(updates.note?.trim());

        return {
          ...issue,
          status: nextStatus,
          assignedCrew: nextCrew,
          priority: nextPriority,
          timeline: shouldAppendTimeline
            ? [
                ...issue.timeline,
                {
                  stage: nextStatus,
                  timestamp: formatNowShort(),
                  actor: 'Municipal Admin Console',
                  note: noteText,
                },
              ]
            : issue.timeline,
        };
      })
    );
  };

  const resetSampleData = () => {
    setIssues(INITIAL_SAMPLE_ISSUES);
  };

  return (
    <IssuesContext.Provider
      value={{
        issues,
        addIssue,
        toggleUpvote,
        addComment,
        updateIssueAdmin,
        resetSampleData,
      }}
    >
      {children}
    </IssuesContext.Provider>
  );
}

export function useIssues() {
  const ctx = useContext(IssuesContext);
  if (!ctx) {
    throw new Error('useIssues must be used within an IssuesProvider');
  }
  return ctx;
}
