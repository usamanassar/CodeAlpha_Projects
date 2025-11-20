from rest_framework import viewsets, status, generics, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from .models import Project, TaskList, Task, TaskComment, Notification
from .serializers import (
    ProjectSerializer, TaskListSerializer, TaskSerializer, TaskCommentSerializer,
    UserSerializer, UserRegistrationSerializer, NotificationSerializer
)


class UserRegistrationView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(
            {"message": "User registered successfully", "user": UserSerializer(serializer.instance).data},
            status=status.HTTP_201_CREATED
        )


class UserDetailView(generics.RetrieveUpdateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ProjectViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        projects = Project.objects.filter(owner=request.user) | Project.objects.filter(members=request.user)
        projects = projects.distinct()
        serializer = ProjectSerializer(projects, many=True)
        return Response(serializer.data)

    def retrieve(self, request, pk=None):
        project = get_object_or_404(Project, pk=pk)
        if project.owner != request.user and request.user not in project.members.all():
            return Response({"error": "Unauthorized"}, status=status.HTTP_403_FORBIDDEN)
        serializer = ProjectSerializer(project)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def create_project(self, request):
        name = request.data.get('name')
        description = request.data.get('description', '')

        if not name:
            return Response({"error": "name required"}, status=status.HTTP_400_BAD_REQUEST)

        project = Project.objects.create(owner=request.user, name=name, description=description)
        project.members.add(request.user)

        # Create default task lists
        TaskList.objects.create(project=project, title="To Do", position=0)
        TaskList.objects.create(project=project, title="In Progress", position=1)
        TaskList.objects.create(project=project, title="Review", position=2)
        TaskList.objects.create(project=project, title="Done", position=3)

        serializer = ProjectSerializer(project)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['put'])
    def update_project(self, request, pk=None):
        project = get_object_or_404(Project, pk=pk, owner=request.user)
        serializer = ProjectSerializer(project, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def add_member(self, request, pk=None):
        project = get_object_or_404(Project, pk=pk)
        if project.owner != request.user:
            return Response({"error": "Only owner can add members"}, status=status.HTTP_403_FORBIDDEN)

        user_id = request.data.get('user_id')
        user = get_object_or_404(User, pk=user_id)
        project.members.add(user)

        Notification.objects.create(
            user=user,
            project=project,
            message=f"{request.user.username} added you to project {project.name}"
        )

        serializer = ProjectSerializer(project)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def remove_member(self, request, pk=None):
        project = get_object_or_404(Project, pk=pk, owner=request.user)
        user_id = request.data.get('user_id')
        user = get_object_or_404(User, pk=user_id)
        project.members.remove(user)
        return Response({"message": "Member removed"})


class TaskViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['post'])
    def create_task(self, request):
        task_list_id = request.data.get('task_list_id')
        title = request.data.get('title')

        if not all([task_list_id, title]):
            return Response({"error": "task_list_id and title required"}, status=status.HTTP_400_BAD_REQUEST)

        task_list = get_object_or_404(TaskList, pk=task_list_id)

        task = Task.objects.create(
            task_list=task_list,
            title=title,
            description=request.data.get('description', ''),
            priority=request.data.get('priority', 'medium')
        )

        serializer = TaskSerializer(task)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['put'])
    def update_task(self, request, pk=None):
        task = get_object_or_404(Task, pk=pk)
        serializer = TaskSerializer(task, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'])
    def delete_task(self, request, pk=None):
        task = get_object_or_404(Task, pk=pk)
        task.delete()
        return Response({"message": "Task deleted"})

    @action(detail=True, methods=['post'])
    def assign_task(self, request, pk=None):
        task = get_object_or_404(Task, pk=pk)
        user_id = request.data.get('user_id')
        user = get_object_or_404(User, pk=user_id)
        task.assigned_to = user
        task.save()

        Notification.objects.create(
            user=user,
            task=task,
            message=f"{request.user.username} assigned task '{task.title}' to you"
        )

        serializer = TaskSerializer(task)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        task = get_object_or_404(Task, pk=pk)
        status_val = request.data.get('status')
        if status_val not in dict(Task.STATUS_CHOICES):
            return Response({"error": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)

        task.status = status_val
        task.save()
        serializer = TaskSerializer(task)
        return Response(serializer.data)


class TaskCommentViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['post'])
    def add_comment(self, request):
        task_id = request.data.get('task_id')
        content = request.data.get('content')

        if not all([task_id, content]):
            return Response({"error": "task_id and content required"}, status=status.HTTP_400_BAD_REQUEST)

        task = get_object_or_404(Task, pk=task_id)
        comment = TaskComment.objects.create(task=task, author=request.user, content=content)

        Notification.objects.create(
            user=task.assigned_to or task.task_list.project.owner,
            task=task,
            message=f"{request.user.username} commented on task '{task.title}'"
        )

        serializer = TaskCommentSerializer(comment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'])
    def delete_comment(self, request, pk=None):
        comment = get_object_or_404(TaskComment, pk=pk, author=request.user)
        comment.delete()
        return Response({"message": "Comment deleted"})


class NotificationViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        notifications = Notification.objects.filter(user=request.user)
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def unread_count(self, request):
        count = Notification.objects.filter(user=request.user, is_read=False).count()
        return Response({"unread_count": count})

    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        notification = get_object_or_404(Notification, pk=pk, user=request.user)
        notification.is_read = True
        notification.save()
        return Response({"message": "Marked as read"})
