import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { User, Lock, LogIn } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  employeeId: z.string().min(1, "请输入员工编号"),
  password: z.string().min(1, "请输入密码"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface EmployeeLoginProps {
  onLoginSuccess: (employee: any) => void;
}

export default function EmployeeLogin({ onLoginSuccess }: EmployeeLoginProps) {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormData) => {
      const response = await apiRequest("POST", "/api/employee/login", data);
      return await response.json();
    },
    onSuccess: (employee) => {
      console.log("Login response:", employee); // Debug log
      toast({
        title: "登录成功",
        description: `欢迎，${employee?.name || "用户"}！`,
      });
      onLoginSuccess(employee);
    },
    onError: (error: any) => {
      toast({
        title: "登录失败",
        description: error.message || "员工编号或密码错误",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-yellow-100 to-amber-200 flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Logo/Title */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <User className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-semibold text-yellow-900 mb-2">员工登录</h1>
          <p className="text-yellow-700">请使用您的员工账号登录打卡系统</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-yellow-200/30 p-6">
            {/* Employee ID Input */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-2">
                  员工编号
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-yellow-400" size={20} />
                  <input
                    {...register("employeeId")}
                    type="text"
                    placeholder="请输入员工编号"
                    className="w-full pl-10 pr-4 py-3 bg-white/80 border border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                  />
                </div>
                {errors.employeeId && (
                  <p className="text-red-500 text-sm mt-1">{errors.employeeId.message}</p>
                )}
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-2">
                  密码
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-yellow-400" size={20} />
                  <input
                    {...register("password")}
                    type="password"
                    placeholder="请输入密码"
                    className="w-full pl-10 pr-4 py-3 bg-white/80 border border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                  />
                </div>
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loginMutation.isPending}
            className={`w-full h-14 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-white font-semibold rounded-2xl shadow-lg transition-all duration-300 transform active:scale-95 ${
              loginMutation.isPending ? 'opacity-75 cursor-not-allowed' : ''
            }`}
          >
            <div className="flex items-center justify-center space-x-3">
              {loginMutation.isPending ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <LogIn size={24} />
              )}
              <span className="text-lg">
                {loginMutation.isPending ? '登录中...' : '登录'}
              </span>
            </div>
          </button>
        </form>

        {/* Help Text */}
        <div className="mt-8 text-center">
          <p className="text-sm text-yellow-600">
            默认密码：123456
          </p>
          <p className="text-xs text-yellow-500 mt-2">
            如有问题，请联系系统管理员
          </p>
        </div>
      </div>
    </div>
  );
}