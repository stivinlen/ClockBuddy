import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { X } from "lucide-react";

const employeeSchema = z.object({
  name: z.string().min(1, "姓名不能为空"),
  employeeId: z.string().min(1, "员工编号不能为空"),
  department: z.string().min(1, "部门不能为空"),
  position: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee?: {
    id: number;
    name: string;
    employeeId: string;
    department: string;
    position?: string;
  };
}

export default function EmployeeModal({ isOpen, onClose, employee }: EmployeeModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      name: "",
      employeeId: "",
      department: "",
      position: "",
    },
  });

  // 当employee prop变化时，重新填充表单数据
  useEffect(() => {
    if (employee) {
      setValue("name", employee.name);
      setValue("employeeId", employee.employeeId);
      setValue("department", employee.department);
      setValue("position", employee.position || "");
    } else {
      reset({
        name: "",
        employeeId: "",
        department: "",
        position: "",
      });
    }
  }, [employee, setValue, reset]);

  const department = watch("department");
  const departments = ["技术部", "销售部", "行政部", "财务部"];

  const createEmployeeMutation = useMutation({
    mutationFn: (data: EmployeeFormData) => apiRequest("POST", "/api/employees", data),
    onSuccess: () => {
      toast({
        title: "员工创建成功",
        description: "员工信息已保存",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      onClose();
      reset();
    },
    onError: (error: any) => {
      toast({
        title: "创建失败",
        description: error.message || "请重试",
        variant: "destructive",
      });
    },
  });

  const updateEmployeeMutation = useMutation({
    mutationFn: (data: EmployeeFormData) => 
      apiRequest("PUT", `/api/employees/${employee?.id}`, data),
    onSuccess: () => {
      toast({
        title: "员工更新成功",
        description: "员工信息已更新",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      onClose();
      reset();
    },
    onError: (error: any) => {
      toast({
        title: "更新失败",
        description: error.message || "请重试",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EmployeeFormData) => {
    if (employee) {
      updateEmployeeMutation.mutate(data);
    } else {
      createEmployeeMutation.mutate(data);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {employee ? "编辑员工" : "添加员工"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">姓名</Label>
            <Input
              id="name"
              placeholder="请输入员工姓名"
              {...register("name")}
              error={errors.name?.message}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="employeeId">员工编号</Label>
            <Input
              id="employeeId"
              placeholder="请输入员工编号"
              {...register("employeeId")}
              error={errors.employeeId?.message}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">部门</Label>
            <Select value={department} onValueChange={(value) => setValue("department", value)}>
              <SelectTrigger>
                <SelectValue placeholder="请选择部门" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.department && (
              <p className="text-sm text-red-500">{errors.department.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">职位</Label>
            <Input
              id="position"
              placeholder="请输入职位"
              {...register("position")}
            />
          </div>

          <DialogFooter className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              取消
            </Button>
            <Button 
              type="submit" 
              disabled={createEmployeeMutation.isPending || updateEmployeeMutation.isPending}
            >
              {createEmployeeMutation.isPending || updateEmployeeMutation.isPending ? "保存中..." : "保存"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
