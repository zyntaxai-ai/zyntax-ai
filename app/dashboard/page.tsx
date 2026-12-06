const [recentLogs, setRecentLogs] = useState<
    { id: string; phone: string; scenario: string; status: string; deposit_amount: number }[]
  >([]);

  const fetchLiveTelemetry = async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("call_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      const totalCalls = data.length;
      const chairs = data.filter((row) => row.chair_booked).length;
      const deposits = data.reduce((sum, row) => sum + Number(row.deposit_amount || 0), 0);
      const followups = data.filter((row) => row.followup_pending).length;

      setStats({
        totalCallsHandled: totalCalls,
        confirmedChairs: chairs,
        depositsCollected: deposits,
        pendingFollowups: followups,
      });
      setRecentLogs(data.slice(0, 5));
    }
  };
