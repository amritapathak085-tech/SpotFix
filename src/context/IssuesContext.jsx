import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_SAMPLE_ISSUES } from '../data/sampleIssues';
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from '../lib/supabase';

const IssuesContext = createContext(null);

function formatShortTimestamp(dateInput) {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) {
    return formatShortTimestamp(new Date());
  }
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Recently';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} ${diffMinutes === 1 ? 'min' : 'mins'} ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function normalizeJsonArray(value, fallback = []) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function normalizeCoordinates(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const x = Number(value.x);
    const y = Number(value.y);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      return { x, y };
    }
  }
  if (typeof value === 'string') {
    try {
      return normalizeCoordinates(JSON.parse(value));
    } catch {
      return { x: 50, y: 50 };
    }
  }
  return { x: 50, y: 50 };
}

export function mapDbIssueToFrontend(row) {
  const createdAt = row.created_at || new Date().toISOString();
  const status = row.status || 'Reported';
  const reporterName = row.reporter_name || 'Community Member';

  const fallbackTimeline = [
    {
      stage: status,
      timestamp: formatShortTimestamp(createdAt),
      actor: `Citizen Intake (${reporterName})`,
      note: 'Submitted via SpotFix web portal.',
    },
  ];

  const parsedTimeline = normalizeJsonArray(row.timeline, fallbackTimeline);

  return {
    id: row.tracking_id || String(row.id),
    dbId: row.id,
    title: row.title || 'Untitled Civic Report',
    category: row.category || 'Roadways',
    status,
    priority: row.priority || 'Medium',
    district: row.district || 'District 1 — Civic Center',
    address: row.address || 'Location logged',
    coordinates: normalizeCoordinates(row.coordinates),
    reportedAt: createdAt,
    reportedRelative: formatRelativeTime(createdAt),
    reporterName,
    assignedCrew: row.assigned_crew || 'Unassigned',
    slaHours: typeof row.sla_hours === 'number' ? row.sla_hours : 48,
    upvotes: typeof row.upvotes === 'number' ? row.upvotes : 1,
    upvotedByUser: false,
    imageUrl: row.image_url || '',
    description: row.description || '',
    timeline: parsedTimeline.length > 0 ? parsedTimeline : fallbackTimeline,
    comments: normalizeJsonArray(row.comments, []),
    isSample: false,
  };
}

const SAMPLE_RECORDS = INITIAL_SAMPLE_ISSUES.map((issue) => ({
  ...issue,
  isSample: true,
}));

function mergeIssues(dbIssues, sampleIssues) {
  const seenIds = new Set();
  const merged = [];

  for (const issue of dbIssues) {
    if (!issue?.id || seenIds.has(issue.id)) continue;
    seenIds.add(issue.id);
    merged.push(issue);
  }

  for (const sample of sampleIssues) {
    if (!sample?.id || seenIds.has(sample.id)) continue;
    seenIds.add(sample.id);
    merged.push({ ...sample, isSample: true });
  }

  return merged;
}

export function IssuesProvider({ children }) {
  const [issues, setIssues] = useState(SAMPLE_RECORDS);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState(null);

  const fetchIssues = useCallback(async ({ silent = false } = {}) => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      setError(
        supabaseConfigError ||
          'Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY) are not configured. Showing sample demo issues only.'
      );
      return;
    }

    if (!silent) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('issues')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      const mappedDbIssues = (data || []).map(mapDbIssueToFrontend);
      setIssues(mergeIssues(mappedDbIssues, SAMPLE_RECORDS));
    } catch (err) {
      setError(
        err?.message ||
          'Unable to load persisted reports from Supabase. Showing sample demo issues.'
      );
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const addIssue = async (payload) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        supabaseConfigError ||
          'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your local .env file.'
      );
    }

    const reporterName = payload.reporterName?.trim() || 'Community Member';
    const slaHours =
      payload.priority === 'Critical'
        ? 24
        : payload.priority === 'High'
          ? 48
          : payload.priority === 'Low'
            ? 96
            : 72;

    const initialTimeline = [
      {
        stage: 'Reported',
        timestamp: formatShortTimestamp(new Date()),
        actor: `Citizen Intake (${reporterName})`,
        note: 'Submitted via SpotFix web portal.',
      },
    ];

    const safeImageUrl =
      typeof payload.imageUrl === 'string' && !payload.imageUrl.startsWith('data:')
        ? payload.imageUrl
        : '';

    // Omit id and tracking_id so PostgreSQL generates the UUID and SF-2049+ tracking ID
    const insertPayload = {
      title: payload.title.trim(),
      category: payload.category,
      status: 'Reported',
      priority: payload.priority,
      district: payload.district,
      address: payload.address.trim(),
      description: payload.description.trim(),
      coordinates: payload.coordinates || { x: 52, y: 46 },
      reporter_name: reporterName,
      assigned_crew: 'Unassigned',
      sla_hours: slaHours,
      upvotes: 1,
      image_url: safeImageUrl,
      timeline: initialTimeline,
      comments: [],
    };

    const { data, error: insertError } = await supabase
      .from('issues')
      .insert([insertPayload])
      .select()
      .single();

    if (insertError) {
      throw new Error(
        insertError.message || 'Failed to save civic report to the database.'
      );
    }

    if (!data) {
      throw new Error('Database did not return the created civic report.');
    }

    const mappedIssue = mapDbIssueToFrontend(data);

    setIssues((prev) => {
      const existingDb = prev.filter((item) => !item.isSample && item.id !== mappedIssue.id);
      const existingSamples = prev.filter((item) => item.isSample);
      return mergeIssues([mappedIssue, ...existingDb], existingSamples);
    });

    return mappedIssue;
  };

  // Kept local for Phase 1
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

  // Kept local for Phase 1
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

  // Enforces authenticated admin session & database-confirmed updates only on persisted records
  const updateIssueAdmin = async (issueId, updates) => {
    const targetIssue = issues.find((item) => item.id === issueId);
    if (!targetIssue) {
      return {
        ok: false,
        isPermissionError: false,
        message: `Issue ${issueId} could not be found.`,
      };
    }

    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        isPermissionError: true,
        message:
          supabaseConfigError ||
          'Supabase is not configured. Admin updates require a live database connection and authenticated admin access.',
      };
    }

    if (targetIssue.isSample) {
      return {
        ok: false,
        isPermissionError: true,
        message: `Cannot update ${issueId}: sample demo records are read-only. Admin updates apply only to persisted database records.`,
      };
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !sessionData?.session?.user) {
      return {
        ok: false,
        isPermissionError: true,
        message: 'Authentication required: please sign in as an active SpotFix administrator.',
      };
    }

    const nextStatus = updates.status ?? targetIssue.status;
    const nextCrew = updates.assignedCrew ?? targetIssue.assignedCrew;
    const nextPriority = updates.priority ?? targetIssue.priority;

    const statusChanged = nextStatus !== targetIssue.status;
    const crewChanged = nextCrew !== targetIssue.assignedCrew;
    const noteText =
      updates.note?.trim() ||
      (statusChanged
        ? `Status updated to ${nextStatus}${nextCrew !== 'Unassigned' ? ` · Crew: ${nextCrew}` : ''}.`
        : crewChanged
          ? `Assigned to ${nextCrew}.`
          : `Priority updated to ${nextPriority}.`);

    const nextTimeline = [
      ...targetIssue.timeline,
      {
        stage: nextStatus,
        timestamp: formatShortTimestamp(new Date()),
        actor: `Admin (${sessionData.session.user.email || 'SpotFix Operations'})`,
        note: noteText,
      },
    ];

    let query = supabase
      .from('issues')
      .update({
        status: nextStatus,
        assigned_crew: nextCrew,
        priority: nextPriority,
        timeline: nextTimeline,
      });

    query = targetIssue.dbId
      ? query.eq('id', targetIssue.dbId)
      : query.eq('tracking_id', issueId);

    const { data, error: updateError } = await query.select().maybeSingle();

    if (updateError) {
      return {
        ok: false,
        isPermissionError: true,
        message: `Database update failed for ${issueId}: ${updateError.message}`,
      };
    }

    if (!data) {
      return {
        ok: false,
        isPermissionError: true,
        message: `Update blocked for ${issueId}: insufficient administrator permissions or record no longer exists in the database.`,
      };
    }

    const mappedUpdated = mapDbIssueToFrontend(data);
    setIssues((prev) =>
      prev.map((item) => (item.id === issueId ? mappedUpdated : item))
    );

    await fetchIssues({ silent: true });

    return {
      ok: true,
      message: `Saved changes for ${issueId} to Supabase.`,
    };
  };

  const resetSampleData = () => {
    fetchIssues();
  };

  const dbIssuesCount = issues.filter((item) => !item.isSample).length;

  return (
    <IssuesContext.Provider
      value={{
        issues,
        isLoading,
        error,
        dbIssuesCount,
        isSupabaseConfigured,
        refreshIssues: fetchIssues,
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
