import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import EmployeeModal from "./employee-modal";
import { useState } from "react";
import { Table, Button, Space, Avatar, Tag } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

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

  // Employee columns for Ant Design Table
  const employeeColumns: ColumnsType<Employee> = [
    {
      title: '员工',
      dataIndex: 'name',
      key: 'name',
      width: 300,
      render: (name: string, record: Employee) => (
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 bg-gradient-to-br ${getAvatarColor(name)} rounded-full flex items-center justify-center`}>
            <span className="text-white text-sm font-medium">
              {getInitials(name)}
            </span>
          </div>
          <div>
            <div className="font-medium text-slate-800">{name}</div>
            <div className="text-sm text-slate-500">{record.employeeId}</div>
          </div>
        </div>
      ),
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 120,
    },
    {
      title: '职位',
      dataIndex: 'position',
      key: 'position',
      width: 120,
      render: (position: string) => position || '--',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record: Employee) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditEmployee(record)}
          />
          <Button
            type="text"
            icon={<DeleteOutlined />}
            danger
            onClick={() => deleteEmployeeMutation.mutate(record.id)}
            loading={deleteEmployeeMutation.isPending}
          />
        </Space>
      ),
    },
  ];

  // Attendance records columns for Ant Design Table
  const recordColumns: ColumnsType<AttendanceRecordWithEmployee> = [
    {
      title: '员工',
      dataIndex: ['employee', 'name'],
      key: 'employee',
      width: 250,
      render: (name: string, record: AttendanceRecordWithEmployee) => (
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 bg-gradient-to-br ${getAvatarColor(name)} rounded-full flex items-center justify-center`}>
            <span className="text-white text-sm font-medium">
              {getInitials(name)}
            </span>
          </div>
          <div>
            <div className="font-medium text-slate-800">{name}</div>
            <div className="text-sm text-slate-500">{record.employee.employeeId}</div>
          </div>
        </div>
      ),
    },
    {
      title: '部门',
      dataIndex: ['employee', 'department'],
      key: 'department',
      width: 100,
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 100,
      render: (date: string) => formatDate(date),
    },
    {
      title: '上班时间',
      dataIndex: 'clockIn',
      key: 'clockIn',
      width: 100,
      render: (clockIn: string) => formatTime(clockIn),
    },
    {
      title: '下班时间',
      dataIndex: 'clockOut',
      key: 'clockOut',
      width: 100,
      render: (clockOut: string) => formatTime(clockOut),
    },
    {
      title: '工时',
      dataIndex: 'workHours',
      key: 'workHours',
      width: 80,
      render: (workHours: number) => formatWorkHours(workHours),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record: AttendanceRecordWithEmployee) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined />}
          />
          <Button
            type="text"
            icon={<DeleteOutlined />}
            danger
            onClick={() => deleteRecordMutation.mutate(record.id)}
            loading={deleteRecordMutation.isPending}
          />
        </Space>
      ),
    },
  ];

  // Convert Badge to Tag for Ant Design
  const getStatusTag = (status: string) => {
    switch (status) {
      case "正常":
        return <Tag color="success">正常</Tag>;
      case "迟到":
        return <Tag color="warning">迟到</Tag>;
      case "早退":
        return <Tag color="error">早退</Tag>;
      case "缺勤":
        return <Tag color="error">缺勤</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <Table
            columns={showEmployeesOnly ? employeeColumns : recordColumns}
            dataSource={showEmployeesOnly ? filteredEmployees : filteredRecords}
            rowKey="id"
            scroll={{ y: 400 }}
            sticky={{ offsetHeader: 0 }}
            pagination={{
              showSizeChanger: false,
              showQuickJumper: false,
              showTotal: (total, range) => `显示 ${range[0]}-${range[1]} 条，共 ${total} 条记录`,
            }}
            size="middle"
          />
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
