import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import EstimationWizard from "@/components/forms/EstimationWizard";
import { 
  Calculator, 
  FileText, 
  DollarSign, 
  Clock, 
  TrendingUp, 
  Users,
  Plus,
  ArrowUpRight,
  CheckCircle
} from "lucide-react";

const initialStats = [
  {
    title: "Estimations",
    value: "5",
    change: "3 Completed, 2 Pending",
    icon: Calculator,
    color: "text-blue-500"
  },
  {
    title: "Proposals",
    value: "3",
    change: "2 Completed, 1 Pending",
    icon: FileText,
    color: "text-orange-500"
  },
  {
    title: "Pending Reviews",
    value: "8",
    change: "4 urgent",
    icon: Clock,
    color: "text-green-500"
  },
  {
    title: "Active Projects",
    value: "12",
    change: "+2 from last week",
    icon: TrendingUp,
    color: "text-purple-500"
  }
];

const initialRecentEstimations = [
  {
    id: "EST-001",
    client: "Acme Corp",
    project: "E-commerce Platform",
    status: "pending_review",
    value: "$45,000",
    progress: 85
  },
  {
    id: "EST-002", 
    client: "Tech Solutions Inc",
    project: "Mobile App Development",
    status: "approved",
    value: "$28,500",
    progress: 100
  },
  {
    id: "EST-003",
    client: "StartupXYZ",
    project: "MVP Development",
    status: "in_progress",
    value: "$15,200",
    progress: 45
  }
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "approved":
      return <Badge className="bg-green-500/20 text-green-500 border-green-500/30">Approved</Badge>;
    case "pending_review":
      return <Badge className="bg-orange-500/20 text-orange-500 border-orange-500/30">Pending Review</Badge>;
    case "in_progress":
      return <Badge className="bg-blue-500/20 text-blue-500 border-blue-500/30">In Progress</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function Dashboard() {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [stats, setStats] = useState(initialStats);
  const [recentEstimations, setRecentEstimations] = useState(initialRecentEstimations);

  useEffect(() => {
    import("@/lib/api").then(({ api }) => {
      api.dashboard.summary().then((s: any) => {
        setStats([
          { title: "Estimations", value: String(s.active_estimations), change: "", icon: Calculator, color: "text-blue-500" },
          { title: "Pending Reviews", value: String(s.pending_reviews), change: "", icon: Clock, color: "text-green-500" },
          { title: "Pricing Ready", value: String(s.pricing_ready_estimations), change: "", icon: DollarSign, color: "text-orange-500" },
          { title: "Active Projects", value: String(s.active_estimations), change: "", icon: TrendingUp, color: "text-purple-500" },
        ]);
      }).catch(() => {});
      api.estimations.list().then((items: any[]) => {
        const mapped = items.slice(0, 5).map((e: any) => ({
          id: e.id,
          client: e.client,
          project: e.title,
          status: e.status,
          value: "$-",
          progress: 0,
        }));
        setRecentEstimations(mapped);
      }).catch(() => {});
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your estimations, proposals, and team performance
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Users className="w-4 h-4" />
            Team View
          </Button>
          {/* Admin has view-only access */}
          {false && (
            <Button onClick={() => setIsWizardOpen(true)} className="gap-2 btn-primary">
              <Plus className="w-4 h-4" />
              New Estimation
            </Button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="card-elevated card-hover">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Estimations */}
        <Card className="card-elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Estimations</CardTitle>
                <CardDescription>
                  Latest project estimations and their status
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                View All
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentEstimations.map((estimation) => (
              <div key={estimation.id} className="space-y-2 p-4 rounded-lg bg-surface-elevated border border-border/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calculator className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{estimation.project}</p>
                      <p className="text-xs text-muted-foreground">{estimation.client}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{estimation.value}</p>
                    <p className="text-xs text-muted-foreground">{estimation.id}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  {getStatusBadge(estimation.status)}
                  <div className="flex items-center gap-2">
                    <Progress value={estimation.progress} className="w-20 h-2" />
                    <span className="text-xs text-muted-foreground">{estimation.progress}%</span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Frequently used actions and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Admin view-only - no creation buttons */}
            <Button 
              variant="outline" 
              className="w-full justify-start gap-3 h-12"
              onClick={() => window.location.href = '/estimations'}
            >
              <Calculator className="w-5 h-5 text-primary" />
              <div className="text-left">
                <p className="font-medium">View Estimations</p>
                <p className="text-xs text-muted-foreground">Browse all project estimations</p>
              </div>
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start gap-3 h-12"
              onClick={() => window.location.href = '/estimations?filter=pending_review'}
            >
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div className="text-left">
                <p className="font-medium">Review Pending</p>
                <p className="text-xs text-muted-foreground">8 estimations waiting for review</p>
              </div>
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start gap-3 h-12"
              onClick={() => window.location.href = '/pricing'}
            >
              <DollarSign className="w-5 h-5 text-green-600" />
              <div className="text-left">
                <p className="font-medium">Update Pricing</p>
                <p className="text-xs text-muted-foreground">Manage role and region rates</p>
              </div>
            </Button>
          </CardContent>
        </Card>
      </div>

      <EstimationWizard 
        open={isWizardOpen} 
        onOpenChange={setIsWizardOpen}
        onComplete={() => {}}
      />
    </div>
  );
}