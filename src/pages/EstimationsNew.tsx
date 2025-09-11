import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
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
  DollarSign,
  Upload,
  Download,
  FileText,
  Clock,
  Users
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import JsonExcelUpload from "@/components/forms/JsonExcelUpload";

const initialEstimations = [
  {
    id: "EST-001",
    projectTitle: "E-commerce Platform Redesign",
    clientName: "Acme Corp",
    description: "Complete redesign of existing e-commerce platform with modern UI/UX",
    status: "pending_review",
    estimator: "Sarah Johnson",
    createdAt: "2024-01-15",
    resources: [
      { role: "Frontend Developer", region: "UAE", days: 15, allocation: "FT" },
      { role: "UI/UX Designer", region: "UK", days: 10, allocation: "PT" }
    ],
    deliveryTimeline: "45 days"
  },
  {
    id: "EST-002",
    projectTitle: "Mobile App Development",
    clientName: "Tech Solutions Inc",
    description: "Native mobile app for iOS and Android platforms",
    status: "approved",
    estimator: "Mike Chen",
    createdAt: "2024-01-12",
    resources: [
      { role: "Frontend Developer", region: "India", days: 25, allocation: "FT" },
      { role: "Backend Developer", region: "India", days: 20, allocation: "FT" }
    ],
    deliveryTimeline: "60 days"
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
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function EstimationsNew() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [estimations, setEstimations] = useState(initialEstimations);
  const [isNewEstimationOpen, setIsNewEstimationOpen] = useState(false);
  const { toast } = useToast();

  // Form state for new estimation
  const [formData, setFormData] = useState({
    projectTitle: "",
    clientName: "",
    description: ""
  });

  const handleJSONUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const json = JSON.parse(e.target?.result as string);
          // Populate form with JSON data
          setFormData({
            projectTitle: json.projectTitle || "",
            clientName: json.clientName || "",
            description: json.description || ""
          });
          toast({
            title: "JSON uploaded successfully",
            description: "Form has been populated with uploaded data"
          });
        } catch (error) {
          toast({
            title: "Error",
            description: "Invalid JSON format",
            variant: "destructive"
          });
        }
      };
      reader.readAsText(file);
    }
  };

  const handleExcelDownload = () => {
    // Generate Excel template
    toast({
      title: "Excel template downloaded",
      description: "You can now edit and re-upload the file"
    });
  };

  const handleCreateEstimation = () => {
    if (!formData.projectTitle || !formData.clientName) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const newEstimation = {
      id: `EST-${String(estimations.length + 1).padStart(3, '0')}`,
      ...formData,
      status: "draft",
      estimator: "Current User",
      createdAt: new Date().toISOString().split('T')[0],
      resources: [],
      deliveryTimeline: "TBD"
    };

    setEstimations([newEstimation, ...estimations]);
    setFormData({ projectTitle: "", clientName: "", description: "" });
    setIsNewEstimationOpen(false);
    
    toast({
      title: "Success",
      description: "New estimation created successfully"
    });
  };

  const filteredEstimations = estimations.filter((estimation) => {
    const matchesSearch = estimation.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         estimation.clientName.toLowerCase().includes(searchTerm.toLowerCase());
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
            Manage project estimations with JSON/Excel workflow
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExcelDownload} className="gap-2">
            <Download className="w-4 h-4" />
            Excel Template
          </Button>
          <Button onClick={() => setIsNewEstimationOpen(true)} className="gap-2 btn-primary">
            <Plus className="w-4 h-4" />
            New Estimation
          </Button>
        </div>
      </div>

      <JsonExcelUpload />

      {/* Create New Estimation Form */}
      {isNewEstimationOpen && (
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Create New Estimation</CardTitle>
            <CardDescription>
              Enter basic project information or upload JSON data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Project Title *</label>
                <Input
                  value={formData.projectTitle}
                  onChange={(e) => setFormData({...formData, projectTitle: e.target.value})}
                  placeholder="Enter project title"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Client Name *</label>
                <Input
                  value={formData.clientName}
                  onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                  placeholder="Enter client name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Enter project description"
                rows={3}
              />
            </div>
            <div className="flex items-center gap-4 pt-4 border-t">
              <div className="space-y-2">
                <label className="text-sm font-medium">Upload JSON</label>
                <Input
                  type="file"
                  accept=".json"
                  onChange={handleJSONUpload}
                  className="w-auto"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleCreateEstimation} className="gap-2">
                <Calculator className="w-4 h-4" />
                Create Estimation
              </Button>
              <Button variant="outline" onClick={() => setIsNewEstimationOpen(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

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
                <TableHead>Resources</TableHead>
                <TableHead>Timeline</TableHead>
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
                        <p className="font-medium">{estimation.projectTitle}</p>
                        <p className="text-sm text-muted-foreground">{estimation.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{estimation.clientName}</TableCell>
                  <TableCell>{getStatusBadge(estimation.status)}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {estimation.resources.map((resource, idx) => (
                        <div key={idx} className="text-xs flex items-center gap-2">
                          <Users className="w-3 h-3" />
                          <span>{resource.role}</span>
                          <Badge variant="outline" className="text-xs">
                            {resource.days}d {resource.allocation}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Clock className="w-3 h-3" />
                      {estimation.deliveryTimeline}
                    </div>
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
                        <DropdownMenuItem>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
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
    </div>
  );
}