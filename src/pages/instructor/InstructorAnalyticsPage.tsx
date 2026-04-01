import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    BarChart3, TrendingUp, Users, BookOpen, AlertTriangle,
    Sparkles, Calendar, ArrowUpRight, DollarSign, Zap, MapPin, MousePointer2
} from "lucide-react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell,
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    Funnel, FunnelChart, LabelList
} from "recharts";
import api from "@/services/api";
import { toast } from "sonner";

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

export default function InstructorAnalyticsPage() {
    const [stats, setStats] = useState<any>({
        totalStudents: 0,
        atRisk: 0,
        avgCompletion: "0%",
        engagementData: [],
        insights: [],
        lessonEngagement: [],
        liveStudents: 0,
        totalRevenue: 0,
        monthlyRevenue: [],
        quizBottlenecks: [],
        funnelData: [],
        topRegions: [],
        suggestions: []
    });
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [statsRes, studentsRes] = await Promise.all([
                api.get('/instructor/stats'),
                api.get('/instructor/students')
            ]);
            if (statsRes.data) setStats(statsRes.data);
            if (studentsRes.data) setStudents(studentsRes.data);
        } catch (error) {
            toast.error("Failed to load analytics");
        } finally {
            setLoading(false);
        }
    };

    const handleBulkIntervention = async () => {
        try {
            const res = await api.post('/instructor/bulk-intervention');
            toast.success(`Success! Sent personalized encouragement to ${res.data.count} high-risk students.`);
        } catch (err) {
            toast.error("Failed to send bulk intervention.");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
    );

    const engagementData = stats.engagementData || [];

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-foreground tracking-tight">Advanced Analytics</h1>
                    <p className="text-muted-foreground font-medium">Deep dive into course performance and learner behavior</p>
                </div>
                
                {/* Live Activity Counter */}
                <div className="flex items-center gap-3 bg-success/10 px-4 py-2 rounded-2xl border border-success/20">
                    <div className="relative">
                        <div className="w-3 h-3 bg-success rounded-full animate-ping" />
                        <div className="absolute inset-0 w-3 h-3 bg-success rounded-full" />
                    </div>
                    <span className="text-sm font-black text-success uppercase tracking-wider">
                        {stats.liveStudents || 0} Students Live
                    </span>
                </div>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[
                    { label: "Completion", value: stats.avgCompletion, icon: TrendingUp, color: "text-success", bg: "bg-success/10" },
                    { label: "Active", value: stats.totalStudents, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
                    { label: "Revenue", value: `$${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                    { label: "At Risk", value: stats.atRisk, icon: AlertTriangle, color: "text-accent", bg: "bg-accent/10" },
                    { label: "Live", value: stats.liveStudents, icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10" },
                ].map((s: any, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass-card rounded-2xl p-5 border border-border/40 shadow-md group hover:bg-white/5 transition-all"
                    >
                        <div className={`w-10 h-10 rounded-xl ${s.bg} ${s.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                            <s.icon className="w-5 h-5" />
                        </div>
                        <h3 className="text-2xl font-black text-foreground tracking-tighter">{s.value}</h3>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-0.5">{s.label}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Engagement Trend */}
                <div className="glass-card rounded-3xl p-8 border border-border/40 shadow-xl">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-black text-foreground">Content Engagement</h3>
                        <BarChart3 className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={engagementData}>
                                <defs>
                                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, opacity: 0.5 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, opacity: 0.5 }} />
                                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
                                <Area type="monotone" dataKey="views" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                                <Area type="monotone" dataKey="completions" stroke="#10b981" strokeWidth={3} fillOpacity={0.1} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Conversion Funnel */}
                <div className="glass-card rounded-3xl p-8 border border-border/40 shadow-xl overflow-hidden relative">
                    <h3 className="text-xl font-black text-foreground mb-1">Conversion Funnel</h3>
                    <p className="text-xs text-muted-foreground mb-8">Visitor to quiz mastery journey</p>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <FunnelChart>
                                <Tooltip contentStyle={{ borderRadius: '16px' }} />
                                <Funnel dataKey="value" data={stats.funnelData || []} isAnimationActive>
                                    <LabelList position="right" fill="#888" stroke="none" dataKey="name" fontSize={10} fontStyle="italic" />
                                </Funnel>
                            </FunnelChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue Growth Chart */}
                <div className="lg:col-span-2 glass-card rounded-3xl p-8 border border-border/40 shadow-xl bg-emerald-500/5">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-black text-foreground">Revenue Insights</h3>
                            <p className="text-xs text-muted-foreground font-medium">Monthly course enrollment earnings</p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-black text-emerald-500">${stats.totalRevenue.toLocaleString()}</p>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Total Earnings</p>
                        </div>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.monthlyRevenue || []}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 700}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                                <Tooltip contentStyle={{ borderRadius: '16px' }} />
                                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Quiz Bottlenecks Histogram */}
                <div className="glass-card rounded-3xl p-8 border border-border/40 shadow-xl">
                    <h3 className="text-xl font-black text-foreground mb-2">Quiz Bottlenecks</h3>
                    <p className="text-xs text-muted-foreground font-medium mb-8">Courses with the lowest quiz success rates</p>
                    <div className="space-y-6">
                        {stats.quizBottlenecks && stats.quizBottlenecks.length > 0 ? (
                            stats.quizBottlenecks.map((quiz: any, i: number) => (
                                <div key={i} className="space-y-1.5">
                                    <div className="flex justify-between text-[10px] font-black uppercase">
                                        <span className="text-foreground truncate w-40">{quiz.name}</span>
                                        <span className={quiz.avgScore < 50 ? 'text-accent' : 'text-muted-foreground'}>{quiz.avgScore}% Avg</span>
                                    </div>
                                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${quiz.avgScore}%` }}
                                            className={`h-full rounded-full ${quiz.avgScore < 50 ? 'bg-accent' : 'bg-primary'}`}
                                        />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center py-10 text-xs italic text-muted-foreground">Not enough quiz data yet.</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Lesson Popularity Heatmap */}
                <div className="glass-card rounded-3xl p-8 border border-border/40 shadow-xl">
                    <h3 className="text-xl font-black text-foreground mb-8">Lesson Performance Heatmap</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={stats.lessonEngagement || []} margin={{ left: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(0,0,0,0.05)" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, width: 100 }} interval={0} />
                                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none' }} />
                                <Bar dataKey="views" fill="#818cf8" radius={[0, 6, 6, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Skill Competency Radar */}
                <div className="glass-card rounded-3xl p-8 border border-border/40 shadow-xl">
                    <h3 className="text-xl font-black text-foreground mb-8">Skill Competency Map</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                                { subject: 'Development', A: stats.avgCompletion.replace('%','') },
                                { subject: 'Logic', A: 85 },
                                { subject: 'Architecture', A: 65 },
                                { subject: 'Deployment', A: 40 },
                                { subject: 'UI/UX', A: 75 },
                            ]}>
                                <PolarGrid stroke="rgba(0,0,0,0.05)" />
                                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                                <Radar name="Student Proficiency" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Global Learner Distribution */}
                <div className="glass-card rounded-3xl p-8 border border-border/40 shadow-xl overflow-hidden relative bg-blue-500/5">
                    <div className="flex items-center gap-2 mb-8">
                        <MapPin className="w-5 h-5 text-blue-500" />
                        <h3 className="text-xl font-black text-foreground">Regional Distribution</h3>
                    </div>
                    <div className="space-y-5">
                        {stats.topRegions && stats.topRegions.map((region: any, i: number) => (
                            <div key={i} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">{region.flag}</span>
                                    <span className="text-sm font-bold text-foreground">{region.country}</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-sm font-bold">{region.students} Students</span>
                                    <div className="w-24 h-1 bg-blue-500/20 rounded-full mt-1 overflow-hidden">
                                        <div className="h-full bg-blue-500" style={{ width: `${(region.students / stats.totalStudents) * 100}%` }} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Dropout Risk Prediction Table */}
            <div className="glass-card rounded-3xl border border-border/40 shadow-xl overflow-hidden">
                <div className="p-8 border-b border-border/40">
                    <h3 className="text-xl font-black text-foreground">AI Dropout Risk Prediction</h3>
                    <p className="text-sm text-muted-foreground mt-1">Machine Learning identifies students who may need intervention</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-secondary/20">
                                <th className="px-6 py-4 text-left text-xs font-black uppercase text-muted-foreground tracking-widest">Student</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase text-muted-foreground tracking-widest">Risk Level</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase text-muted-foreground tracking-widest">Probability</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase text-muted-foreground tracking-widest">Average Score</th>
                                <th className="px-6 py-4 text-right text-xs font-black uppercase text-muted-foreground tracking-widest">Suggested Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                            {students.filter(s => s.risk === 'high' || s.risk === 'medium').map((s) => (
                                <tr key={s.id} className="hover:bg-secondary/10 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">{s.name[0]}</div>
                                            <div>
                                                <p className="text-sm font-bold text-foreground">{s.name}</p>
                                                <p className="text-[10px] text-muted-foreground">{s.course}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                            s.risk === 'high' ? 'bg-accent/10 text-accent' : 'bg-warning/10 text-warning'
                                        }`}>
                                            {s.risk}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-foreground">{(s.probability * 100).toFixed(1)}%</td>
                                    <td className="px-6 py-4 text-sm font-bold text-foreground">{s.quizAvg}%</td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-xs font-bold text-primary hover:underline flex items-center gap-1 ml-auto">
                                            Send Reminder <ArrowUpRight className="w-3 h-3" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {students.filter(s => s.risk === 'high' || s.risk === 'medium').length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground text-sm italic">All students seem to be on track! No high-risk learners identified.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bulk Intervention Action */}
            {students.filter(s => s.risk === 'high').length > 0 && (
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 rounded-3xl bg-accent/5 border border-accent/20 flex flex-col md:flex-row items-center justify-between gap-6"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                            <AlertTriangle className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-foreground">AI Intervention Required</h3>
                            <p className="text-sm text-muted-foreground font-medium">We detected {students.filter(s => s.risk === 'high').length} high-risk students today.</p>
                        </div>
                    </div>
                    <button 
                        onClick={handleBulkIntervention}
                        className="px-8 py-4 rounded-2xl bg-accent text-white font-black text-sm shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                        Encourage All At-Risk <Sparkles className="w-4 h-4" />
                    </button>
                </motion.div>
            )}
            
            <div className="glass-card rounded-3xl p-8 border border-border/40 shadow-xl bg-primary/5">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" />
                        <h3 className="text-xl font-black text-foreground">AI Intelligence Hub</h3>
                    </div>
                    <div className="text-[10px] bg-primary/10 text-primary px-3 py-1 rounded-full font-black uppercase tracking-widest">
                        Model Version 4.0 Pro
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Insights Grid */}
                    <div className="grid grid-cols-1 gap-4">
                        {stats.insights && stats.insights.length > 0 ? (
                            stats.insights.map((insight: any, i: number) => (
                                <div key={i} className={`p-5 rounded-2xl bg-white/50 border border-border/40 flex gap-4 items-start`}>
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                        insight.type === 'success' ? 'bg-success/15 text-success' : 
                                        insight.type === 'warning' ? 'bg-accent/15 text-accent' : 
                                        'bg-primary/15 text-primary'
                                    }`}>
                                        <Sparkles className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-foreground">{insight.title}</p>
                                        <p className="text-xs text-muted-foreground mt-1">{insight.message}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-muted-foreground text-sm">Waiting for more engagement data...</p>
                        )}
                    </div>

                    {/* AI Improvement Engine Suggestions */}
                    <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20">
                        <div className="flex items-center gap-2 mb-4">
                            <MousePointer2 className="w-4 h-4 text-primary" />
                            <h4 className="text-sm font-black text-foreground uppercase tracking-widest">AI Improvement Suggestions</h4>
                        </div>
                        <div className="space-y-4">
                            {stats.suggestions && stats.suggestions.length > 0 ? (
                                stats.suggestions.map((s: string, i: number) => (
                                    <p key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                                        <span className="text-primary font-black">•</span> {s}
                                    </p>
                                ))
                            ) : (
                                <p className="text-xs text-muted-foreground italic">No specific improvements suggested at this time. Your courses are performing optimally.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
