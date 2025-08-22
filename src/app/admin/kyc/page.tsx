"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  FileText,
  Search,
  Filter
} from 'lucide-react';

interface KYCSubmission {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  cnic_number: string;
  phone_number: string;
  address: string;
  city: string;
  country: string;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  submitted_at: string;
  reviewed_at?: string;
  review_notes?: string;
  rejection_reason?: string;
}

export default function AdminKYCPage() {
  const [submissions, setSubmissions] = useState<KYCSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<KYCSubmission | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/kyc/submissions');
      const result = await response.json();
      
      if (result.success) {
        setSubmissions(result.data);
      } else {
        toast.error('Failed to load KYC submissions');
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast.error('Failed to load KYC submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (submissionId: string, status: 'approved' | 'rejected', notes?: string) => {
    try {
      const response = await fetch('/api/admin/kyc/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          submission_id: submissionId,
          status,
          review_notes: notes,
          rejection_reason: status === 'rejected' ? rejectionReason : undefined
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(`KYC ${status} successfully`);
        fetchSubmissions();
        setSelectedSubmission(null);
        setReviewNotes('');
        setRejectionReason('');
      } else {
        toast.error(result.error || 'Failed to update KYC status');
      }
    } catch (error) {
      console.error('Error updating KYC status:', error);
      toast.error('Failed to update KYC status');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      case 'under_review':
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <Clock className="w-3 h-3 mr-1" />
            Under Review
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const filteredSubmissions = submissions.filter(submission => {
    const matchesStatus = statusFilter === 'all' || submission.status === statusFilter;
    const matchesSearch = 
      submission.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      submission.phone_number.includes(searchTerm) ||
      submission.cnic_number.includes(searchTerm);
    
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 border-2 border-current rounded-full border-t-transparent animate-spin" />
          <span>Loading KYC submissions...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">KYC Management</h1>
          <p className="text-muted-foreground">
            Review and manage user verification submissions
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1">
            {submissions.length} Total Submissions
          </Badge>
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 px-3 py-1">
            {submissions.filter(s => s.status === 'pending').length} Pending Review
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, phone, or CNIC..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="w-full md:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submissions List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* List Panel */}
        <Card>
          <CardHeader>
            <CardTitle>KYC Submissions ({filteredSubmissions.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-96 overflow-y-auto">
              {filteredSubmissions.map((submission) => (
                <div
                  key={submission.id}
                  className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedSubmission?.id === submission.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => setSelectedSubmission(submission)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{submission.full_name}</h4>
                    {getStatusBadge(submission.status)}
                  </div>
                  
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      {submission.email}
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3 h-3" />
                      {submission.phone_number}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3" />
                      {submission.city}, {submission.country}
                    </div>
                  </div>
                  
                  <div className="mt-2 text-xs text-muted-foreground">
                    Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
              
              {filteredSubmissions.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No KYC submissions found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Details Panel */}
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedSubmission ? 'Review Submission' : 'Select a submission to review'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedSubmission ? (
              <div className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Personal Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <label className="font-medium">Full Name</label>
                      <p className="text-muted-foreground">{selectedSubmission.full_name}</p>
                    </div>
                    <div>
                      <label className="font-medium">Email</label>
                      <p className="text-muted-foreground">{selectedSubmission.email}</p>
                    </div>
                    <div>
                      <label className="font-medium">CNIC Number</label>
                      <p className="text-muted-foreground">{selectedSubmission.cnic_number}</p>
                    </div>
                    <div>
                      <label className="font-medium">Phone</label>
                      <p className="text-muted-foreground">{selectedSubmission.phone_number}</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Address Information */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Address Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <label className="font-medium">Address</label>
                      <p className="text-muted-foreground">{selectedSubmission.address}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-medium">City</label>
                        <p className="text-muted-foreground">{selectedSubmission.city}</p>
                      </div>
                      <div>
                        <label className="font-medium">Country</label>
                        <p className="text-muted-foreground">{selectedSubmission.country}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Current Status */}
                <div>
                  <h4 className="font-semibold mb-3">Current Status</h4>
                  <div className="flex items-center gap-2 mb-3">
                    {getStatusBadge(selectedSubmission.status)}
                    <span className="text-sm text-muted-foreground">
                      Submitted {new Date(selectedSubmission.submitted_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {selectedSubmission.review_notes && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <label className="font-medium text-sm">Previous Review Notes</label>
                      <p className="text-muted-foreground text-sm mt-1">{selectedSubmission.review_notes}</p>
                    </div>
                  )}
                </div>

                {/* Review Actions */}
                {selectedSubmission.status === 'pending' && (
                  <>
                    <Separator />
                    <div className="space-y-4">
                      <h4 className="font-semibold">Review Decision</h4>
                      
                      <div>
                        <label className="font-medium text-sm mb-2 block">Review Notes</label>
                        <Textarea
                          value={reviewNotes}
                          onChange={(e) => setReviewNotes(e.target.value)}
                          placeholder="Add notes about this review..."
                          rows={3}
                        />
                      </div>

                      <div>
                        <label className="font-medium text-sm mb-2 block">Rejection Reason (if rejecting)</label>
                        <Input
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Reason for rejection..."
                        />
                      </div>

                      <div className="flex gap-3">
                        <Button
                          onClick={() => handleStatusChange(selectedSubmission.id, 'approved', reviewNotes)}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve KYC
                        </Button>
                        
                        <Button
                          onClick={() => handleStatusChange(selectedSubmission.id, 'rejected', reviewNotes)}
                          variant="destructive"
                          className="flex-1"
                          disabled={!rejectionReason}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject KYC
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Select a KYC submission from the list to review details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
