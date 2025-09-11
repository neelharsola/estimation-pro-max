import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import EstimationWizard from "@/components/forms/EstimationWizard";
import EstimationDetailsDialog from "@/components/dialogs/EstimationDetailsDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2,
  Calculator,
  Calendar,
  DollarSign
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const initialEstimations = [
  {
    id: "EST-001",
    client: "Acme Corp",
    project: "E-commerce Platform Redesign",
    status: "pending_review",
    estimator: "Sarah Johnson",
    createdAt: "2024-01-15",
    value: "$45,000",
    features: 12,
    reviewers: 2
  },
  {
    id: "EST-002",
    client: "Tech Solutions Inc",
    project: "Mobile App Development",
    status: "approved",
    estimator: "Mike Chen",
    createdAt: "2024-01-12",
    value: "$28,500",
    features: 8,
    reviewers: 3
  },
  {
    id: "EST-003",
    client: "StartupXYZ",
    project: "MVP Development",
    status: "in_progress",
    estimator: "Alex Rivera",
    createdAt: "2024-01-10",
    value: "$15,200",
    features: 6,
    reviewers: 1
  },
  {
    id: "EST-004",
    client: "Global Enterprise",
    project: "CRM Integration",
    status: "draft",
    estimator: "Lisa Park",
    createdAt: "2024-01-08",
    value: "$67,800",
    features: 15,
    reviewers: 0
  },
  {
    id: "EST-005",
    client: "Local Business",
    project: "Website Revamp",
    status: "rejected",
    estimator: "Tom Wilson",
    createdAt: "2024-01-05",
    value: "$8,900",
    features: 4,
    reviewers: 2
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
    case "draft":
      return <Badge className="bg-gray-500/20 text-gray-500 border-gray-500/30">Draft</Badge>;
    case "rejected":
      return <Badge className="bg-red-500/20 text-red-500 border-red-500/30">Rejected</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function Estimations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [estimations, setEstimations] = useState(initialEstimations);
  useEffect(() => {
    import("@/lib/api").then(({ api }) => {
      api.estimations.list().then((items: any[]) => {
        const mapped = items.map((e: any) => ({
          id: e.id,
          client: e.client,
          project: e.title,
          status: e.status === "under_review" ? "pending_review" : e.status,
          estimator: e.creator_id,
          createdAt: new Date(e.created_at).toISOString().split('T')[0],
          value: "$-",
          features: e.current_version?.features?.length || 0,
          reviewers: e.review_records?.length || 0,
        }));
        setEstimations(mapped);
      }).catch(() => {});
    });
  }, []);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [selectedEstimation, setSelectedEstimation] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleNewEstimation = (newEstimation: any) => {
    setEstimations(prev => [newEstimation, ...prev]);
  };

  const handleViewDetails = (estimation: any) => {
    setSelectedEstimation(estimation);
    setIsDetailsOpen(true);
  };

  const handleUpdateEstimation = (updatedEstimation: any) => {
    setEstimations(prev => 
      prev.map(est => est.id === updatedEstimation.id ? updatedEstimation : est)
    );
  };

  const filteredEstimations = estimations.filter((estimation) => {
    const matchesSearch = estimation.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         estimation.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         estimation.estimator.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || estimation.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Estimations</h1>
          <p className="text-muted-foreground">
            Manage project estimations and review workflows
          </p>
        </div>
        <Button onClick={() => setIsWizardOpen(true)} className="gap-2 btn-primary">
          <Plus className="w-4 h-4" />
          New Estimation
        </Button>
      </div>

      {/* Filters */}
      <Card className="card-elevated">
        <CardContent className="pt-6">
          <div className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search estimations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="pending_review">Pending Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Estimations Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Project Estimations</CardTitle>
          <CardDescription>
            {filteredEstimations.length} of {estimations.length} estimations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Estimator</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Features</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[70px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEstimations.map((estimation) => (
                <TableRow key={estimation.id} className="hover:bg-surface-hover">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Calculator className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{estimation.project}</p>
                        <p className="text-sm text-muted-foreground">{estimation.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{estimation.client}</TableCell>
                  <TableCell>{getStatusBadge(estimation.status)}</TableCell>
                  <TableCell>{estimation.estimator}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3 text-green-500" />
                      {estimation.value}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{estimation.features} features</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {estimation.createdAt}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewDetails(estimation)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleViewDetails(estimation)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => {
                            const updatedEstimations = estimations.filter(e => e.id !== estimation.id);
                            setEstimations(updatedEstimations);
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <EstimationWizard 
        open={isWizardOpen} 
        onOpenChange={setIsWizardOpen}
        onComplete={handleNewEstimation}
      />
      
      <EstimationDetailsDialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        estimation={selectedEstimation}
        onUpdate={handleUpdateEstimation}
      />
    </div>
  );
}