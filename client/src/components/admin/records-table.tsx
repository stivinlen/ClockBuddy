import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, User } from "lucide-react";
import EmployeeModal from "./employee-modal";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Employee {
  id: number;
  name: string;
  employeeId: string;
  department: string;
  position?: string;
}

interface AttendanceRecordWithEmployee {
  id: number;
  employeeId: number;
  date: string;
  clockIn?: string;
  clockOut?: string;
  status: string;
  workHours?: number;
  employee: Employee;
}

interface RecordsTableProps {
  searchTerm: string;
  selectedDepartment: string;
  selectedDate: string;
  showEmployeesOnly?: boolean;
}

export default function RecordsTable({
  searchTerm,
  selectedDepartment,
  selectedDate,
  showEmployeesOnly = false,
}: RecordsTableProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setEditingEmployee(null);
  };

  const { data: records = [], isLoading } = useQuery<AttendanceRecordWithEmployee[]>({
    queryKey: ["/api/attendance"],
    enabled: !showEmployeesOnly,
  });

  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
    enabled: showEmployeesOnly,
  });

  const deleteRecordMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/attendance/${id}`),
    onSuccess: () => {
      toast({
        title: "记录已删除",
        description: "打卡记录删除成功",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
    },
    onError: () => {
      toast({
        title: "删除失败",
        description: "请重试",
        variant: "destructive",
      });
    },
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/employees/${id}`),
    onSuccess: () => {
      toast({
        title: "员工已删除",
        description: "员工信息删除成功",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
    },
    onError: () => {
      toast({
        title: "删除失败",
        description: "请重试",
        variant: "destructive",
      });
    },
  });

  const filteredRecords = records.filter((record) => {
    // 检查employee是否存在，避免null引用错误
    if (!record.employee) return false;
    
    const matchesSearch = record.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = !selectedDepartment || record.employee.department === selectedDepartment;
    const matchesDate = !selectedDate || new Date(record.date).toDateString() === new Date(selectedDate).toDateString();
    
    return matchesSearch && matchesDepartment && matchesDate;
  });

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch = employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = !selectedDepartment || employee.department === selectedDepartment;
    
    return matchesSearch && matchesDepartment;
  });

  const formatTime = (dateTime?: string) => {
    if (!dateTime) return "--:--:--";
    return new Date(dateTime).toLocaleTimeString('zh-CN', { hour12: false });
  };

  const formatDate = (dateTime: string) => {
    return new Date(dateTime).toLocaleDateString('zh-CN');
  };

  const formatWorkHours = (minutes?: number) => {
    if (!minutes) return "--";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}.${Math.round(mins / 6)}h`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "normal":
        return <Badge variant="default" className="bg-green-100 text-green-800">正常</Badge>;
      case "late":
        return <Badge variant="destructive">迟到</Badge>;
      case "early":
        return <Badge variant="secondary">早退</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getInitials = (name: string) => {
    return name.charAt(0);
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      "from-blue-500 to-indigo-600",
      "from-green-500 to-emerald-600",
      "from-purple-500 to-pink-600",
      "from-orange-500 to-red-600",
      "from-cyan-500 to-blue-600",
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (isLoading || loadingEmployees) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-slate-600">加载中...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead>
              <tr className="text-sm font-medium text-slate-700">
                {showEmployeesOnly ? (
                  <>
                    <th className="h-12 px-4 text-left align-middle w-96">员工</th>
                    <th className="h-12 px-4 text-left align-middle w-32">部门</th>
                    <th className="h-12 px-4 text-left align-middle w-32">职位</th>
                    <th className="h-12 px-4 text-left align-middle w-24">操作</th>
                  </>
                ) : (
                  <>
                    <th className="h-12 px-4 text-left align-middle w-64">员工</th>
                    <th className="h-12 px-4 text-left align-middle w-24">部门</th>
                    <th className="h-12 px-4 text-left align-middle w-24">日期</th>
                    <th className="h-12 px-4 text-left align-middle w-24">上班时间</th>
                    <th className="h-12 px-4 text-left align-middle w-24">下班时间</th>
                    <th className="h-12 px-4 text-left align-middle w-16">工时</th>
                    <th className="h-12 px-4 text-left align-middle w-16">状态</th>
                    <th className="h-12 px-4 text-left align-middle w-20">操作</th>
                  </>
                )}
              </tr>
            </thead>
          </table>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="table-fixed w-full">
              <TableHeader className="sr-only">
                <TableRow>
                  {showEmployeesOnly ? (
                    <>
                      <TableHead className="w-96">员工</TableHead>
                      <TableHead className="w-32">部门</TableHead>
                      <TableHead className="w-32">职位</TableHead>
                      <TableHead className="w-24">操作</TableHead>
                    </>
                  ) : (
                    <>
                      <TableHead className="w-64">员工</TableHead>
                      <TableHead className="w-24">部门</TableHead>
                      <TableHead className="w-24">日期</TableHead>
                      <TableHead className="w-24">上班时间</TableHead>
                      <TableHead className="w-24">下班时间</TableHead>
                      <TableHead className="w-16">工时</TableHead>
                      <TableHead className="w-16">状态</TableHead>
                      <TableHead className="w-20">操作</TableHead>
                    </>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {showEmployeesOnly ? (
                  filteredEmployees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell className="px-4">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 bg-gradient-to-br ${getAvatarColor(employee.name)} rounded-full flex items-center justify-center`}>
                            <span className="text-white text-sm font-medium">
                              {getInitials(employee.name)}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium text-slate-800">{employee.name}</div>
                            <div className="text-sm text-slate-500">{employee.employeeId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 text-sm text-slate-700">{employee.department}</TableCell>
                      <TableCell className="px-4 text-sm text-slate-700">{employee.position || "--"}</TableCell>
                      <TableCell className="px-4">
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEditEmployee(employee)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => deleteEmployeeMutation.mutate(employee.id)}
                            disabled={deleteEmployeeMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  filteredRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="px-4">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 bg-gradient-to-br ${getAvatarColor(record.employee.name)} rounded-full flex items-center justify-center`}>
                            <span className="text-white text-sm font-medium">
                              {getInitials(record.employee.name)}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium text-slate-800">{record.employee.name}</div>
                            <div className="text-sm text-slate-500">{record.employee.employeeId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 text-sm text-slate-700">{record.employee.department}</TableCell>
                      <TableCell className="px-4 text-sm text-slate-700">{formatDate(record.date)}</TableCell>
                      <TableCell className="px-4 text-sm text-slate-700">{formatTime(record.clockIn)}</TableCell>
                      <TableCell className="px-4 text-sm text-slate-700">{formatTime(record.clockOut)}</TableCell>
                      <TableCell className="px-4 text-sm text-slate-700">{formatWorkHours(record.workHours)}</TableCell>
                      <TableCell className="px-4">{getStatusBadge(record.status)}</TableCell>
                      <TableCell className="px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => deleteRecordMutation.mutate(record.id)}
                            disabled={deleteRecordMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
            <div className="text-sm text-slate-600">
              显示 1-{showEmployeesOnly ? filteredEmployees.length : filteredRecords.length} 条，共 {showEmployeesOnly ? filteredEmployees.length : filteredRecords.length} 条记录
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled>上一页</Button>
              <Button variant="default" size="sm">1</Button>
              <Button variant="outline" size="sm" disabled>下一页</Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Employee Edit Modal */}
      <EmployeeModal
        isOpen={isEditModalOpen}
        onClose={handleCloseModal}
        employee={editingEmployee}
      />
    </>
  );
}
