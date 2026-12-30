  useEffect(() => {
    let active = true;
    async function init() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;

      if (!user) {
        router.replace("/login");
        return;
      }

      if (!active) return;
      setUserEmail(user.email || "");

      // Check if user has already chosen Dental or Realtor
      const { data: membership } = await supabase
        .from("organization_members")
        .select(
          "organization_id, organizations(name, industry, is_approved, deposit_enabled, deposit_amount_usd, deposit_visit_types)"
        )
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();

      // If brand-new user (Email or Google/OAuth), send to /onboarding to choose vertical first!
      if (!membership?.organization_id) {
        router.replace("/onboarding");
        return;
      }

      const orgData = (membership as any)?.organizations;
      setOrgId(membership.organization_id);
      if (orgData?.name) setOrgName(orgData.name);
      if (orgData?.industry) {
        setIndustry(orgData.industry);
        setNewLead((prev) => ({
          ...prev,
          category:
            orgData.industry === "dental" ? "Dental Implants" : "3BHK Buyer Inquiry",
        }));
      }
      if (typeof orgData?.is_approved === "boolean") setIsApproved(orgData.is_approved);
      if (typeof orgData?.deposit_enabled === "boolean") setDepositEnabled(orgData.deposit_enabled);
      if (orgData?.deposit_amount_usd !== undefined) {
        setDepositAmount(String(orgData.deposit_amount_usd));
      }
      if (orgData?.deposit_visit_types) setDepositVisitTypes(orgData.deposit_visit_types);

      await loadWorkspaceData(membership.organization_id);
      if (active) setLoading(false);
    }

    init();
    return () => {
      active = false;
    };
  }, [router, loadWorkspaceData]);
