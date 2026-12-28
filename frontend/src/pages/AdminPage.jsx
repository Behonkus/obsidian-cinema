import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Users, Key, Gift, DollarSign, RefreshCw, Shield, ShieldOff,
  Monitor, Copy, Search, TrendingUp, UserCheck, UserX, Trash2,
  Activity, Clock, Film, Smartphone, Mail
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import BannersAdmin from "@/components/admin/BannersAdmin";
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminPage() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [missingLic, setMissingLic] = useState([]);
  const [issuing, setIssuing] = useState(null);
  const [resending, setResending] = useState(null);

  const resendKey = async (l) => {
    setResending(l.license_key);
    try {
      const res = await axios.post(`${API}/admin/licenses/resend`, { license_key: l.license_key }, { withCredentials: true });
      toast.success(`Key emailed to ${res.data.email}`);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to resend key");
    } finally {
      setResending(null);
    }
  };

  const issueLicense = async (u) => {
    setIssuing(u.user_id);
    try {
      const res = await axios.post(`${API}/admin/licenses/issue`, { user_id: u.user_id }, { withCredentials: true });
      toast.success(`Key ${res.data.license_key} issued to ${res.data.email}` + (res.data.emailed ? " and emailed" : " (email could not be sent, send it manually)"));
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to issue licence");
    } finally {
      setIssuing(null);
    }
  };
  const [loading, setLoading] = useState(true);
  const [usageData, setUsageData] = useState(null);
  const [userSearch, setUserSearch] = useState("");
  const [licenseSearch, setLicenseSearch] = useState("");
  const [giftEmail, setGiftEmail] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [giftLoading, setGiftLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [generatedGift, setGeneratedGift] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, u, l, usage] = await Promise.all([
        axios.get(`${API}/admin/stats`, { withCredentials: true }),
        axios.get(`${API}/admin/users`, { withCredentials: true }),
        axios.get(`${API}/admin/licenses`, { withCredentials: true }),
        axios.get(`${API}/admin/usage`, { withCredentials: true }).catch(() => ({ data: null })),
      ]);
      setStats(s.data);
      setUsers(u.data.users);
      setLicenses(l.data.licenses);
      setMissingLic(l.data.pro_without_license || []);
      setUsageData(usage.data);
    } catch (err) {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const doAction = async (endpoint, body, successMsg) => {
    try {
      await axios.post(`${API}/admin/licenses/${endpoint}`, body, { withCredentials: true });
      toast.success(successMsg);
      fetchAll();
    } catch (err) {
      const status = err.response?.status;
      const detail = err.response?.data?.detail;
      console.error('Admin action failed:', endpoint, status, err.response?.data || err.message);
      if (status === 401) { toast.error('Your admin login has expired — please sign out and sign in again, then retry.'); setConfirmAction(null); return; }
      toast.error(detail ? `${detail} (${status})` : status ? `Action failed — server error ${status}` : `Action failed — could not reach server (${err.message})`);
    }
    setConfirmAction(null);
  };

  const generateGiftKey = async () => {
    if (!giftEmail.trim()) { toast.error("Enter an email address"); return; }
    setGiftLoading(true);
    try {
      const res = await axios.post(`${API}/admin/licenses/gift`, {
        email: giftEmail.trim(), note: giftNote.trim()
      }, { withCredentials: true });
      toast.success(`Gift key generated: ${res.data.license_key}`);
      setGeneratedGift({ key: res.data.license_key, email: giftEmail.trim(), note: giftNote.trim() });
      setGiftEmail("");
      setGiftNote("");
      fetchAll();
    } catch (err) {
      toast.error("Failed to generate gift key");
    } finally {
      setGiftLoading(false);
    }
  };

  const filteredUsers = users.filter(u => {
    if (!userSearch) return true;
    const q = userSearch.toLowerCase();
    return u.email?.toLowerCase().includes(q) || u.name?.toLowerCase().includes(q);
  });

  const filteredLicenses = licenses.filter(l => {
    if (!licenseSearch) return true;
    const q = licenseSearch.toLowerCase();
    return l.license_key?.toLowerCase().includes(q) || l.email?.toLowerCase().includes(q);
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6" data-testid="admin-page">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h1 className="text-2xl font-[Outfit] font-bold">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Manage users, licenses, and revenue</p>
        </div>
        <div className="ml-auto">
          <Button variant="outline" size="sm" onClick={fetchAll} data-testid="admin-refresh">
            <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid grid-cols-6 w-full max-w-3xl">
          <TabsTrigger value="overview" data-testid="admin-tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="users" data-testid="admin-tab-users">Users</TabsTrigger>
          <TabsTrigger value="licenses" data-testid="admin-tab-licenses">Licenses</TabsTrigger>
          <TabsTrigger value="usage" data-testid="admin-tab-usage">Usage</TabsTrigger>
          <TabsTrigger value="gift" data-testid="admin-tab-gift">Gift Key</TabsTrigger>
          <TabsTrigger value="banners" data-testid="admin-tab-banners">Banners</TabsTrigger>
        </TabsList>

        {/* ── Overview Tab ── */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard icon={Users} label="Total Users" value={stats?.total_users || 0} color="text-blue-400" />
            <StatCard icon={UserCheck} label="Pro Users" value={stats?.pro_users || 0} color="text-emerald-400" />
            <StatCard icon={UserX} label="Free Users" value={stats?.free_users || 0} color="text-amber-400" />
            <StatCard icon={DollarSign} label="Revenue" value={`$${((stats?.total_revenue || 0) / 100).toFixed(0)}`} color="text-green-400" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard icon={Key} label="Total Licenses" value={stats?.total_licenses || 0} color="text-purple-400" />
            <StatCard icon={Shield} label="Active Licenses" value={stats?.active_licenses || 0} color="text-cyan-400" />
            <StatCard icon={Gift} label="Gift Licenses" value={stats?.gift_licenses || 0} color="text-pink-400" />
            <StatCard icon={TrendingUp} label="Transactions" value={stats?.total_transactions || 0} color="text-orange-400" />
          </div>

          {stats?.recent_transactions?.length > 0 && (
            <Card>
              <CardHeader className="pb-2 pt-3 px-4">
                <CardTitle className="text-sm font-medium text-muted-foreground">Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-3">
                <div className="space-y-2">
                  {stats.recent_transactions.map((t, i) => (
                    <div key={i} className="flex items-center justify-between text-sm p-2 rounded bg-secondary/40 border border-border/30">
                      <span className="text-muted-foreground">{t.user_id}</span>
                      <span className="font-medium text-green-400">${((t.amount || 0) / 100).toFixed(2)}</span>
                      <span className="text-xs text-muted-foreground">{t.created_at ? new Date(t.created_at).toLocaleDateString() : ''}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ── Users Tab ── */}
        <TabsContent value="users" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search users by name or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="pl-9"
              data-testid="admin-user-search"
            />
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-3 text-muted-foreground font-medium">User</th>
                      <th className="text-left p-3 text-muted-foreground font-medium">Tier</th>
                      <th className="text-left p-3 text-muted-foreground font-medium">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u, i) => (
                      <tr key={i} className="border-b border-border/30 hover:bg-secondary/30" data-testid={`admin-user-row-${i}`}>
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            {u.picture ? (
                              <img src={u.picture} alt="" className="w-8 h-8 rounded-full" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                                {(u.name || u.email || '?')[0].toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="font-medium">{u.name || 'Unknown'}</p>
                              <p className="text-xs text-muted-foreground">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <Badge variant={u.subscription_tier === 'pro' ? 'default' : 'secondary'}>
                            {u.subscription_tier === 'pro' ? 'Pro' : 'Free'}
                          </Badge>
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr><td colSpan={3} className="p-6 text-center text-muted-foreground">No users found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          <p className="text-xs text-muted-foreground">{filteredUsers.length} of {users.length} users</p>
        </TabsContent>

        {/* ── Licenses Tab ── */}
        <TabsContent value="licenses" className="space-y-4">
          {missingLic.length > 0 && (
            <Card className="border-amber-500/40 bg-amber-500/5" data-testid="admin-missing-licenses">
              <CardContent className="p-4 space-y-2">
                <p className="text-sm font-medium text-amber-400">{missingLic.length} paid Pro {missingLic.length === 1 ? "user has" : "users have"} no licence key</p>
                <p className="text-xs text-muted-foreground">They paid but never reached the "payment successful" page. Issuing creates their key and emails it to them.</p>
                {missingLic.map(u => (
                  <div key={u.user_id} className="flex items-center justify-between gap-3 p-2 rounded-md bg-background border border-border/50" data-testid={`missing-license-${u.user_id}`}>
                    <div className="min-w-0 leading-tight">
                      {u.name && <div className="text-xs font-medium">{u.name}</div>}
                      <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                    </div>
                    <Button size="sm" className="h-7 text-xs" disabled={issuing === u.user_id} onClick={() => issueLicense(u)} data-testid={`issue-license-btn-${u.user_id}`}>
                      {issuing === u.user_id ? "Issuing…" : "Issue licence"}
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by key or email..."
              value={licenseSearch}
              onChange={(e) => setLicenseSearch(e.target.value)}
              className="pl-9"
              data-testid="admin-license-search"
            />
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-3 text-muted-foreground font-medium">License Key</th>
                      <th className="text-left p-3 text-muted-foreground font-medium">Email</th>
                      <th className="text-left p-3 text-muted-foreground font-medium">Status</th>
                      <th className="text-left p-3 text-muted-foreground font-medium">Machine</th>
                      <th className="text-left p-3 text-muted-foreground font-medium">Created</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLicenses.map((l, i) => (
                      <tr key={i} className="border-b border-border/30 hover:bg-secondary/30" data-testid={`admin-license-row-${i}`}>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            <code className="text-xs font-mono bg-secondary px-1.5 py-0.5 rounded">{l.license_key}</code>
                            <button
                              className="text-muted-foreground hover:text-foreground"
                              onClick={() => { navigator.clipboard?.writeText(l.license_key); toast.success('Copied'); }}
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            {l.gift && <Badge variant="outline" className="text-[10px] h-4 px-1 text-pink-400 border-pink-400/30">Gift</Badge>}
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground text-xs">
                          {l.email}
                          {l.last_emailed_at ? (
                            <div className="text-[10px] text-emerald-400/80" data-testid={`license-emailed-${i}`}>Emailed {new Date(l.last_emailed_at).toLocaleString()}</div>
                          ) : l.emailed === false ? (
                            <div className="text-[10px] text-red-400" data-testid={`license-email-failed-${i}`}>Email failed, use Resend Key</div>
                          ) : null}
                        </td>
                        <td className="p-3">
                          <Badge variant={l.is_active ? 'default' : 'destructive'} className={l.is_active ? "text-[10px] bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20" : "text-[10px]"} data-testid={`license-status-${i}`}>
                            {l.is_active ? 'Active' : 'Revoked'}
                          </Badge>
                        </td>
                        <td className="p-3">
                          {l.activated_machine_id ? (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Monitor className="w-3 h-3" />
                              {l.activated_machine_id.substring(0, 12)}...
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground/50">Not activated</span>
                          )}
                        </td>
                        <td className="p-3 text-xs text-muted-foreground">
                          {l.created_at ? new Date(l.created_at).toLocaleDateString() : '—'}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center gap-1 justify-end">
                            {l.email && (
                              <Button
                                variant="ghost" size="sm" className="h-7 px-2 text-xs"
                                disabled={resending === l.license_key}
                                onClick={() => resendKey(l)}
                                title={l.last_emailed_at ? `Last emailed ${new Date(l.last_emailed_at).toLocaleString()}` : `Email this key to ${l.email}`}
                                data-testid={`resend-key-${i}`}
                              >
                                <Mail className="w-3 h-3 mr-1" /> {resending === l.license_key ? 'Sending…' : 'Resend Key'}
                              </Button>
                            )}
                            {l.is_active ? (
                              <Button
                                variant="ghost" size="sm" className="h-7 px-2 text-xs text-destructive hover:text-destructive"
                                onClick={() => setConfirmAction({ type: 'revoke', key: l.license_key })}
                                data-testid={`revoke-${i}`}
                              >
                                <ShieldOff className="w-3 h-3 mr-1" /> Revoke
                              </Button>
                            ) : (
                              <Button
                                variant="ghost" size="sm" className="h-7 px-2 text-xs text-emerald-400"
                                onClick={() => setConfirmAction({ type: 'reactivate', key: l.license_key })}
                                data-testid={`reactivate-${i}`}
                              >
                                <Shield className="w-3 h-3 mr-1" /> Reactivate
                              </Button>
                            )}
                            {l.activated_machine_id && (
                              <Button
                                variant="ghost" size="sm" className="h-7 px-2 text-xs"
                                onClick={() => setConfirmAction({ type: 'reset-machine', key: l.license_key })}
                                data-testid={`reset-machine-${i}`}
                              >
                                <Monitor className="w-3 h-3 mr-1" /> Reset Machine
                              </Button>
                            )}
                            <Button
                              variant="ghost" size="sm" className="h-7 px-2 text-xs text-destructive hover:text-destructive"
                              onClick={() => setConfirmAction({ type: 'delete', key: l.license_key })}
                              data-testid={`delete-license-${i}`}
                            >
                              <Trash2 className="w-3 h-3 mr-1" /> Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredLicenses.length === 0 && (
                      <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">No licenses found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          <p className="text-xs text-muted-foreground">{filteredLicenses.length} of {licenses.length} licenses</p>
        </TabsContent>


        {/* ── Usage Tab ── */}
        <TabsContent value="usage" className="space-y-4">
          {usageData ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Card>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-500/20 flex items-center justify-center">
                      <Smartphone className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{usageData.summary?.total_installs || 0}</p>
                      <p className="text-[11px] text-muted-foreground">Total Installs</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <Activity className="w-4 h-4 text-green-400" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{usageData.summary?.active_7d || 0}</p>
                      <p className="text-[11px] text-muted-foreground">Active (7 days)</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{usageData.summary?.active_30d || 0}</p>
                      <p className="text-[11px] text-muted-foreground">Active (30 days)</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <Film className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{(usageData.summary?.total_movies || 0).toLocaleString()}</p>
                      <p className="text-[11px] text-muted-foreground">Total Media (all users)</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Pro vs Free breakdown */}
              <div className="grid grid-cols-2 gap-3">
                <Card>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Key className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{usageData.summary?.pro_users || 0}</p>
                      <p className="text-[11px] text-muted-foreground">Pro Users (active installs)</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center">
                      <Users className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xl font-bold">{usageData.summary?.free_users || 0}</p>
                      <p className="text-[11px] text-muted-foreground">Free Users (active installs)</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Version Distribution */}
              {usageData.summary?.versions && Object.keys(usageData.summary.versions).length > 0 && (
                <Card>
                  <CardHeader className="pb-2 pt-4 px-5">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Version Distribution</CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-4">
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(usageData.summary.versions).sort((a, b) => b[1] - a[1]).map(([ver, count]) => (
                        <Badge key={ver} variant="secondary" className="text-xs px-3 py-1">
                          v{ver}: {count} user{count !== 1 ? 's' : ''}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Individual User Records */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-5">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    All Desktop Installs ({usageData.records?.length || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm" data-testid="usage-table">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left p-2 text-muted-foreground font-medium text-xs">User</th>
                          <th className="text-left p-2 text-muted-foreground font-medium text-xs">Machine</th>
                          <th className="text-left p-2 text-muted-foreground font-medium text-xs">Tier</th>
                          <th className="text-left p-2 text-muted-foreground font-medium text-xs">Version</th>
                          <th className="text-left p-2 text-muted-foreground font-medium text-xs">Movies</th>
                          <th className="text-left p-2 text-muted-foreground font-medium text-xs">Sessions</th>
                          <th className="text-left p-2 text-muted-foreground font-medium text-xs">First Seen</th>
                          <th className="text-left p-2 text-muted-foreground font-medium text-xs">Last Seen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(usageData.records || []).map((r, i) => {
                          var lastSeen = r.last_seen ? new Date(r.last_seen) : null;
                          var daysAgo = lastSeen ? Math.floor((Date.now() - lastSeen.getTime()) / 86400000) : null;
                          var isRecent = daysAgo !== null && daysAgo <= 7;
                          return (
                            <tr key={i} className="border-b border-border/50 hover:bg-secondary/30">
                              <td className="p-2" data-testid={`usage-user-${i}`}>
                                {r.email ? (
                                  <div className="leading-tight">
                                    {r.name && <div className="text-xs font-medium">{r.name}</div>}
                                    <div className="text-xs text-muted-foreground">{r.email}</div>
                                    {r.other_computer && (
                                      <Badge className="mt-1 bg-orange-500/15 text-orange-400 border-orange-500/30 text-[10px]" title="This licence key is registered to a different computer. Same person on a new PC, or a shared key." data-testid={`usage-other-computer-${i}`}>Key used on another computer</Badge>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-xs text-muted-foreground/60 italic" title="Free desktop users don't sign in, so there is no email to show">Anonymous (free)</span>
                                )}
                              </td>
                              <td className="p-2">
                                <span className="text-xs text-muted-foreground font-mono">
                                  {r.machine_id ? r.machine_id.substring(0, 16) + '...' : '—'}
                                </span>
                              </td>
                              <td className="p-2">
                                <Badge variant={r.is_pro ? "default" : "secondary"} className={r.is_pro ? "bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px]" : "text-[10px]"}>
                                  {r.is_pro ? 'Pro' : 'Free'}
                                </Badge>
                                {!r.is_pro && (r.movie_count || 0) > 500 && (
                                  <Badge className="ml-1 bg-red-500/15 text-red-400 border-red-500/30 text-[10px]" title="Free install with more than 500 titles" data-testid={`usage-over-limit-${i}`}>Over limit</Badge>
                                )}
                              </td>
                              <td className="p-2 text-xs text-muted-foreground">v{r.version || '?'}</td>
                              <td className="p-2 text-xs font-medium">{(r.movie_count || 0).toLocaleString()}</td>
                              <td className="p-2 text-xs text-muted-foreground">{r.session_count || 1}</td>
                              <td className="p-2 text-xs text-muted-foreground">
                                {r.first_seen ? new Date(r.first_seen).toLocaleDateString() : '—'}
                              </td>
                              <td className="p-2">
                                <span className={'text-xs ' + (isRecent ? 'text-green-400 font-medium' : 'text-muted-foreground')}>
                                  {lastSeen ? (daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : daysAgo + ' days ago') : '—'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Activity className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground">No usage data yet. Data appears after users open the desktop app (v1.6.5+).</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>


        {/* ── Gift Key Tab ── */}
        <TabsContent value="banners"><BannersAdmin /></TabsContent>

        <TabsContent value="gift" className="space-y-4">
          <Card>
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-base font-[Outfit] flex items-center gap-2">
                <Gift className="w-5 h-5 text-pink-400" />
                Generate Gift License Key
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5 space-y-4">
              <p className="text-sm text-muted-foreground">
                Create a free Pro license key for someone. The key is single-use and machine-locked on activation.
              </p>
              <div className="space-y-3 max-w-md">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Recipient Email</label>
                  <Input
                    placeholder="user@example.com"
                    value={giftEmail}
                    onChange={(e) => setGiftEmail(e.target.value)}
                    data-testid="gift-email-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Note (optional)</label>
                  <Input
                    placeholder="e.g. Beta tester, reviewer..."
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    data-testid="gift-note-input"
                  />
                </div>
                <Button onClick={generateGiftKey} disabled={giftLoading} data-testid="gift-generate-btn">
                  {giftLoading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Gift className="w-4 h-4 mr-2" />}
                  Generate & Copy Key
                </Button>
              </div>

              {generatedGift && (
                <GiftEmailTemplate gift={generatedGift} onClose={() => setGeneratedGift(null)} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!confirmAction} onOpenChange={(open) => { if (!open) setConfirmAction(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === 'revoke' && 'Revoke License?'}
              {confirmAction?.type === 'reactivate' && 'Reactivate License?'}
              {confirmAction?.type === 'reset-machine' && 'Reset Machine Lock?'}
              {confirmAction?.type === 'delete' && 'Permanently Delete License?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === 'revoke' && `This will deactivate license ${confirmAction?.key}. The user will lose Pro access.`}
              {confirmAction?.type === 'reactivate' && `This will reactivate license ${confirmAction?.key}.`}
              {confirmAction?.type === 'reset-machine' && `This will clear the machine lock on ${confirmAction?.key}, allowing it to be activated on a different machine.`}
              {confirmAction?.type === 'delete' && `This will permanently remove license ${confirmAction?.key} from the database. This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              if (!confirmAction) return;
              doAction(confirmAction.type, { license_key: confirmAction.key },
                confirmAction.type === 'revoke' ? 'License revoked' :
                confirmAction.type === 'reactivate' ? 'License reactivated' :
                confirmAction.type === 'delete' ? 'License permanently deleted' :
                'Machine lock cleared'
              );
            }}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`w-9 h-9 rounded-lg bg-secondary flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold font-[Outfit]">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function GiftEmailTemplate({ gift, onClose }) {
  const emailText = `Subject: You've been upgraded to Obsidian Cinema Pro!
Recipient: ${gift.email}

Hey there,

Great news — the latest release (1.7.7) finds posters and details for even more of your titles, and lets you pop any poster out to full size and flip through your whole collection poster by poster, or run a full-screen Lobby Mode that turns a spare TV into a cinema lobby display, playing all your titles or just your favourites, one collection or one genre. It follows 1.7.4, which made your library glow brighter than ever: hover any poster and the whole window, sidebar included, takes on its colours, and new glow settings let you pick its strength with a live preview, follow the poster's colours or your accent colour, or tap a preset like Cinema, Neon or Calm. Before that, 1.7.3 made adding your collection easier than ever: every drive (USB, external and network) shows in Add Folder, and you can add several folders at once with all their season subfolders. And 1.7.2 gave your library a cleaner look: a tidy toolbar with a single Tools menu, a search and filter bar that stays in view, and new visual effects — posters that tilt and glow on hover, a background that takes on the colours of the poster you're looking at, and a details window tinted to match. It builds on 1.7.0 and 1.7.1: whole TV shows in one card, folder types for Movies, TV Shows, Documentaries and Animations, Director Insights, automatic matching and much more. But...

You've just been gifted a complimentary Obsidian Cinema PRO license! Consider this your all-access pass to the full cinematic experience.

Your Pro License Key:
${gift.key}

Here's how to activate it:

If you haven't grabbed the latest Obsidian Cinema yet, download v1.7.9 here:
https://www.obsidiancinema.com

1. Download and Install the newest version of Obsidian Cinema
2. Open Obsidian Cinema
3. On the Activation page (appears on first launch) or go to Settings > License > Enter License Key
4. Enter the key above and hit Activate

What you're unlocking:
- No limit on how many of your own files your library can hold
- Unlimited collections to organize however you like
- AI-powered movie recommendations tailored to your taste
- Priority access to every new feature we ship

This key is yours alone — it locks to your machine on first activation, so no one else can use it.

Welcome to the Pro side. Enjoy the show.

Cheers,
The Obsidian Cinema Team`;

  const copyEmail = () => {
    navigator.clipboard?.writeText(emailText);
    toast.success("Email text copied to clipboard");
  };

  const copyKey = () => {
    navigator.clipboard?.writeText(gift.key);
    toast.success("License key copied");
  };

  return (
    <div className="mt-4 p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3" data-testid="gift-email-template">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Gift className="w-4 h-4 text-pink-400" />
          Gift key generated for {gift.email}
        </h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xs">Dismiss</button>
      </div>

      <div className="flex items-center gap-2 p-2 rounded bg-secondary border border-border">
        <code className="text-sm font-mono font-bold text-primary flex-1">{gift.key}</code>
        <Button variant="ghost" size="sm" className="h-7 px-2" onClick={copyKey}>
          <Copy className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="relative">
        <pre className="text-xs text-muted-foreground whitespace-pre-wrap bg-secondary/60 border border-border/50 rounded-lg p-4 max-h-64 overflow-y-auto font-sans leading-relaxed">
          {emailText}
        </pre>
      </div>

      <div className="flex gap-2">
        <Button onClick={copyEmail} variant="outline" size="sm" data-testid="copy-gift-email-btn">
          <Copy className="w-4 h-4 mr-1.5" /> Copy Email Text
        </Button>
        <Button
          variant="outline" size="sm"
          onClick={() => {
            const subject = encodeURIComponent("You've been upgraded to Obsidian Cinema Pro!");
            const body = encodeURIComponent(emailText.replace(/^Subject:.*\n+/, ''));
            const to = encodeURIComponent('obsidiancinemaplus@gmail.com');
            window.open(`https://mail.google.com/mail/u/obsidiancinemaplus@gmail.com/?view=cm&to=${to}&su=${subject}&body=${body}`, '_blank');
          }}
          data-testid="open-mailto-btn"
        >
          Draft Email in Gmail
        </Button>
      </div>
    </div>
  );
}
