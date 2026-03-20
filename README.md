# 工地安全检测系统（毕设演示版）

## 架构说明
- 树莓派 4B：只负责摄像头采集和视频推流（推荐 MJPEG）
- 服务器（你的电脑）：Flask 后端 + YOLO 推理 + MySQL + Redis
- 前端：React 多页面可视化

## 页面清单（不含登录注册）
- 监控大屏（核心）
- 历史统计
- 模型管理
- 设备管理
- 系统配置
- 数据导出中心

## 快速启动
1. 把训练好的模型权重放到 `backend/weights/best.pt`
2. 在项目根目录运行：

```bash
docker compose up --build
```

3. 打开：
- 前端：`http://localhost:5173`
- 后端健康检查：`http://localhost:5000/api/health`

## 树莓派推流建议
- 推荐先用 `mjpg-streamer`
- 示例流地址：`http://<树莓派IP>:8080/?action=stream`
- 在“设备管理”页面新增设备并填写流地址
- 点击“拉流检测一次”可触发一次推理并写入历史记录

## 目录结构
```text
backend/
  app/
    models/
    routes/
    services/
    utils/
    static/captures/
frontend/
docker-compose.yml
docs/
```
