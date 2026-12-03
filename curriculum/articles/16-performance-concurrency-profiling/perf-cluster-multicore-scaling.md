# Dùng nhiều lõi CPU

Một tiến trình Node.js đơn lẻ chỉ dùng tối đa **1 nhân CPU** cho Event Loop chính. Nếu bạn thuê một máy chủ ảo (VM) có 8 nhân CPU mà chỉ chạy `node server.js`, 7 nhân còn lại gần như ngồi chơi trong khi 1 nhân phải gồng gánh toàn bộ traffic!

## `node:cluster` trên VM trần vs 1 Process/Container trên Docker/K8s

- **Trên máy chủ vật lý hoặc VM trần**: dùng module **`node:cluster`** (hoặc PM2) để tiến trình chính (*primary*) nhân bản ra `N` tiến trình con (*workers*) chia sẻ chung một cổng TCP lắng nghe.
- **Trên Docker / Kubernetes**: không nên dùng `node:cluster` bên trong container! Hãy để mỗi container chạy đúng **1 tiến trình Node.js** (`CMD ["node", "dist/server.js"]`) và để Kubernetes/Load Balancer nhân bản nhiều container (replicas) — cách này quản lý tài nguyên, log và healthcheck sạch hơn nhiều.

Dù nhân bản bằng `node:cluster` hay nhiều container, quy tắc bắt buộc là ứng dụng phải **stateless**: không lưu session, cache quan trọng hay bộ đếm rate-limit trong RAM cục bộ của từng process, mà đưa ra **Redis hoặc Database** dùng chung.

## Chốt kiến thức – Ghi vào vở

- `node:cluster` nhân bản processes theo nhân CPU trên VM trần; trên Docker/Kubernetes ưu tiên 1 process mỗi container.
- Ứng dụng chạy nhiều process bắt buộc phải stateless (lưu session, cache, rate-limit ra Redis hoặc Database).

**Đọc thêm:** [Node.js: Cluster](https://nodejs.org/api/cluster.html) · [Express: Running in a cluster](https://expressjs.com/en/advanced/best-practice-performance.html#run-your-app-in-a-cluster)
