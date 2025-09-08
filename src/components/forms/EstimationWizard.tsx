import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Calculator,
  FileText,
  Users,
  Check
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BasicInfo {
  projectTitle: string;
  clientName: string;
  description: string;
}

interface Feature {
  id: string;
  name: string;
  estimatedHours: number;
  complexity: "Low" | "Medium" | "High";
  priority: "Low" | "Medium" | "High" | "Critical";
  description: string;
}

interface Resource {
  id: string;
  role: string;
  region: string;
  hours: number;
}

interface EstimationWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: (estimation: any) => void;
}

const roles = [
  "Frontend Developer",
  "Backend Developer", 
  "UI/UX Designer",
  "Project Manager",
  "DevOps Engineer",
  "QA Engineer"
];

const regions = ["UAE", "UK", "USA", "India", "Europe"];

export default function EstimationWizard({ open, onOpenChange, onComplete }: EstimationWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [basicInfo, setBasicInfo] = useState<BasicInfo>({
    projectTitle: "",
    clientName: "",
    description: ""
  });
  const [features, setFeatures] = useState<Feature[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const { toast } = useToast();

  const steps = [
    { id: 1, title: "Basic Information", icon: FileText },
    { id: 2, title: "Features", icon: Calculator },
    { id: 3, title: "Resources", icon: Users }
  ];

  const addFeature = () => {
    const newFeature: Feature = {
      id: Date.now().toString(),
      name: "",
      estimatedHours: 0,
      complexity: "Medium",
      priority: "Medium",
      description: ""
    };
    setFeatures([...features, newFeature]);
  };

  const updateFeature = (id: string, field: keyof Feature, value: any) => {
    setFeatures(features.map(feature => 
      feature.id === id ? { ...feature, [field]: value } : feature
    ));
  };

  const removeFeature = (id: string) => {
    setFeatures(features.filter(feature => feature.id !== id));
  };

  const addResource = () => {
    const newResource: Resource = {
      id: Date.now().toString(),
      role: "",
      region: "",
      hours: 0
    };
    setResources([...resources, newResource]);
  };

  const updateResource = (id: string, field: keyof Resource, value: any) => {
    setResources(resources.map(resource => 
      resource.id === id ? { ...resource, [field]: value } : resource
    ));
  };

  const removeResource = (id: string) => {
    setResources(resources.filter(resource => resource.id !== id));
  };

  const getComplexityBadge = (complexity: string) => {
    switch (complexity) {
      case "Low":
        return <Badge className="bg-green-500/20 text-green-500 border-green-500/30">Low</Badge>;
      case "Medium":
        return <Badge className="bg-orange-500/20 text-orange-500 border-orange-500/30">Medium</Badge>;
      case "High":
        return <Badge className="bg-red-500/20 text-red-500 border-red-500/30">High</Badge>;
      default:
        return <Badge variant="secondary">{complexity}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "Low":
        return <Badge className="bg-gray-500/20 text-gray-500 border-gray-500/30">Low</Badge>;
      case "Medium":
        return <Badge className="bg-blue-500/20 text-blue-500 border-blue-500/30">Medium</Badge>;
      case "High":
        return <Badge className="bg-orange-500/20 text-orange-500 border-orange-500/30">High</Badge>;
      case "Critical":
        return <Badge className="bg-red-500/20 text-red-500 border-red-500/30">Critical</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return basicInfo.projectTitle && basicInfo.clientName && basicInfo.description;
      case 2:
        return features.length > 0 && features.every(f => f.name && f.estimatedHours > 0);
      case 3:
        return resources.length > 0 && resources.every(r => r.role && r.region && r.hours > 0);
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    const totalHours = features.reduce((sum, f) => sum + f.estimatedHours, 0);
    const totalResourceHours = resources.reduce((sum, r) => sum + r.hours, 0);
    
    const estimation = {
      id: `EST-${Date.now().toString().slice(-3)}`,
      ...basicInfo,
      features,
      resources,
      status: "draft",
      createdAt: new Date().toISOString().split('T')[0],
      estimator: "Current User",
      totalHours,
      totalResourceHours,
      reviewers: 0
    };

    onComplete?.(estimation);
    onOpenChange(false);
    
    // Reset form
    setCurrentStep(1);
    setBasicInfo({ projectTitle: "", clientName: "", description: "" });
    setFeatures([]);
    setResources([]);

    toast({
      title: "Estimation Created",
      description: `${estimation.projectTitle} estimation has been created successfully.`,
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="projectTitle">Project Title *</Label>
              <Input
                id="projectTitle"
                value={basicInfo.projectTitle}
                onChange={(e) => setBasicInfo({...basicInfo, projectTitle: e.target.value})}
                placeholder="E-commerce Platform Redesign"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientName">Client Name *</Label>
              <Input
                id="clientName"
                value={basicInfo.clientName}
                onChange={(e) => setBasicInfo({...basicInfo, clientName: e.target.value})}
                placeholder="Acme Corp"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={basicInfo.description}
                onChange={(e) => setBasicInfo({...basicInfo, description: e.target.value})}
                placeholder="Detailed project description..."
                rows={4}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">Features & Requirements</h3>
                <p className="text-sm text-muted-foreground">Add all project features with time estimates</p>
              </div>
              <Button onClick={addFeature} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Feature
              </Button>
            </div>
            
            {features.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No features added yet. Click "Add Feature" to get started.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {features.map((feature, index) => (
                  <Card key={feature.id} className="p-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Feature {index + 1}</h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFeature(feature.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Feature Name *</Label>
                          <Input
                            value={feature.name}
                            onChange={(e) => updateFeature(feature.id, "name", e.target.value)}
                            placeholder="User Authentication"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Estimated Hours *</Label>
                          <Input
                            type="number"
                            value={feature.estimatedHours}
                            onChange={(e) => updateFeature(feature.id, "estimatedHours", parseInt(e.target.value) || 0)}
                            onFocus={(e) => e.target.select()}
                            placeholder="40"
                          />
                        </div>
                      </div>
                      
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Complexity</Label>
                          <Select value={feature.complexity} onValueChange={(value) => updateFeature(feature.id, "complexity", value)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Low">Low</SelectItem>
                              <SelectItem value="Medium">Medium</SelectItem>
                              <SelectItem value="High">High</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Priority</Label>
                          <Select value={feature.priority} onValueChange={(value) => updateFeature(feature.id, "priority", value)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Low">Low</SelectItem>
                              <SelectItem value="Medium">Medium</SelectItem>
                              <SelectItem value="High">High</SelectItem>
                              <SelectItem value="Critical">Critical</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          value={feature.description}
                          onChange={(e) => updateFeature(feature.id, "description", e.target.value)}
                          placeholder="Detailed feature description..."
                          rows={2}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">Resource Allocation</h3>
                <p className="text-sm text-muted-foreground">Define team roles and time allocation</p>
              </div>
              <Button onClick={addResource} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Resource
              </Button>
            </div>
            
            {resources.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No resources added yet. Click "Add Resource" to get started.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role</TableHead>
                      <TableHead>Region</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead className="w-[70px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resources.map((resource) => (
                      <TableRow key={resource.id}>
                        <TableCell>
                          <Select value={resource.role} onValueChange={(value) => updateResource(resource.id, "role", value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                              {roles.map((role) => (
                                <SelectItem key={role} value={role}>{role}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Select value={resource.region} onValueChange={(value) => updateResource(resource.id, "region", value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select region" />
                            </SelectTrigger>
                            <SelectContent>
                              {regions.map((region) => (
                                <SelectItem key={region} value={region}>{region}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={resource.hours}
                            onChange={(e) => updateResource(resource.id, "hours", parseInt(e.target.value) || 0)}
                            onFocus={(e) => e.target.select()}
                            placeholder="160"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeResource(resource.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-primary" />
            Create New Estimation
          </DialogTitle>
          <DialogDescription>
            Follow the steps to create a comprehensive project estimation
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center gap-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center gap-3 ${
                  currentStep === step.id 
                    ? "text-primary" 
                    : currentStep > step.id 
                      ? "text-green-500" 
                      : "text-muted-foreground"
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 text-sm font-semibold ${
                    currentStep === step.id 
                      ? "border-primary bg-primary/10 text-primary" 
                      : currentStep > step.id
                        ? "border-green-500 bg-green-500/10 text-green-500"
                        : "border-muted-foreground/30 text-muted-foreground"
                  }`}>
                    {currentStep > step.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      step.id
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">{step.title}</span>
                    <span className="text-xs opacity-60">Step {step.id}</span>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-6 ${
                    currentStep > step.id ? "bg-green-500" : "bg-muted-foreground/30"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="min-h-[400px]">
          {renderStepContent()}
        </div>

        <DialogFooter>
          <div className="flex justify-between w-full">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            
            {currentStep < 3 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceedToNext()}
                className="gap-2 btn-primary"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                disabled={!canProceedToNext()}
                className="gap-2 btn-primary"
              >
                <Check className="w-4 h-4" />
                Create Estimation
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}