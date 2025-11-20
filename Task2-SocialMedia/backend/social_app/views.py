from rest_framework import viewsets, status, generics, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from .models import UserProfile, Post, Comment, Follow, Like, CommentLike
from .serializers import (
    UserSerializer, UserProfileSerializer, PostSerializer, CommentSerializer,
    UserRegistrationSerializer, FollowSerializer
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


class UserProfileViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        profiles = UserProfile.objects.all()
        serializer = UserProfileSerializer(profiles, many=True)
        return Response(serializer.data)

    def retrieve(self, request, pk=None):
        profile = get_object_or_404(UserProfile, user_id=pk)
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def me(self, request):
        profile = UserProfile.objects.get(user=request.user)
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    @action(detail=False, methods=['put'])
    def update_profile(self, request):
        profile = UserProfile.objects.get(user=request.user)
        if 'bio' in request.data:
            profile.bio = request.data['bio']
        if 'profile_picture' in request.FILES:
            profile.profile_picture = request.FILES['profile_picture']
        profile.save()
        return Response({"message": "Profile updated"}, status=status.HTTP_200_OK)


class PostViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def list(self, request):
        posts = Post.objects.all()
        serializer = PostSerializer(posts, many=True, context={'request': request})
        return Response(serializer.data)

    def retrieve(self, request, pk=None):
        post = get_object_or_404(Post, pk=pk)
        serializer = PostSerializer(post, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def create_post(self, request):
        serializer = PostSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(author=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['put'])
    def update_post(self, request, pk=None):
        post = get_object_or_404(Post, pk=pk, author=request.user)
        serializer = PostSerializer(post, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'])
    def delete_post(self, request, pk=None):
        post = get_object_or_404(Post, pk=pk, author=request.user)
        post.delete()
        return Response({"message": "Post deleted"}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def like_post(self, request, pk=None):
        post = get_object_or_404(Post, pk=pk)
        like, created = Like.objects.get_or_create(user=request.user, post=post)
        if created:
            post.likes_count += 1
            post.save()
            return Response({"message": "Post liked", "liked": True}, status=status.HTTP_200_OK)
        return Response({"message": "Already liked", "liked": True}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def unlike_post(self, request, pk=None):
        post = get_object_or_404(Post, pk=pk)
        like = Like.objects.filter(user=request.user, post=post).first()
        if like:
            like.delete()
            post.likes_count = max(0, post.likes_count - 1)
            post.save()
            return Response({"message": "Post unliked", "liked": False}, status=status.HTTP_200_OK)
        return Response({"message": "Not liked", "liked": False}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def feed(self, request):
        user = request.user
        following_users = Follow.objects.filter(follower=user).values_list('following', flat=True)
        posts = Post.objects.filter(author__in=following_users) | Post.objects.filter(author=user)
        posts = posts.order_by('-created_at')
        serializer = PostSerializer(posts, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def user_posts(self, request):
        username = request.query_params.get('username')
        if not username:
            return Response({"error": "username required"}, status=status.HTTP_400_BAD_REQUEST)
        
        user = get_object_or_404(User, username=username)
        posts = Post.objects.filter(author=user)
        serializer = PostSerializer(posts, many=True, context={'request': request})
        return Response(serializer.data)


class CommentViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    @action(detail=False, methods=['post'])
    def add_comment(self, request):
        post_id = request.data.get('post_id')
        content = request.data.get('content')
        
        if not post_id or not content:
            return Response({"error": "post_id and content required"}, status=status.HTTP_400_BAD_REQUEST)

        post = get_object_or_404(Post, pk=post_id)
        comment = Comment.objects.create(post=post, author=request.user, content=content)
        post.comments_count += 1
        post.save()
        
        serializer = CommentSerializer(comment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'])
    def delete_comment(self, request, pk=None):
        comment = get_object_or_404(Comment, pk=pk, author=request.user)
        post = comment.post
        comment.delete()
        post.comments_count = max(0, post.comments_count - 1)
        post.save()
        return Response({"message": "Comment deleted"}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def like_comment(self, request, pk=None):
        comment = get_object_or_404(Comment, pk=pk)
        like, created = CommentLike.objects.get_or_create(user=request.user, comment=comment)
        if created:
            comment.likes_count += 1
            comment.save()
        return Response({"liked": True, "likes_count": comment.likes_count}, status=status.HTTP_200_OK)


class FollowViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def followers(self, request):
        username = request.query_params.get('username')
        user = get_object_or_404(User, username=username) if username else request.user
        followers = Follow.objects.filter(following=user)
        serializer = FollowSerializer(followers, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def following(self, request):
        username = request.query_params.get('username')
        user = get_object_or_404(User, username=username) if username else request.user
        following = Follow.objects.filter(follower=user)
        serializer = FollowSerializer(following, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def follow_user(self, request):
        user_id = request.data.get('user_id')
        target_user = get_object_or_404(User, pk=user_id)
        
        if target_user == request.user:
            return Response({"error": "Cannot follow yourself"}, status=status.HTTP_400_BAD_REQUEST)

        follow, created = Follow.objects.get_or_create(follower=request.user, following=target_user)
        if created:
            target_profile = UserProfile.objects.get(user=target_user)
            target_profile.followers_count += 1
            target_profile.save()

            user_profile = UserProfile.objects.get(user=request.user)
            user_profile.following_count += 1
            user_profile.save()

            return Response({"message": "User followed"}, status=status.HTTP_200_OK)
        return Response({"message": "Already following"}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def unfollow_user(self, request):
        user_id = request.data.get('user_id')
        target_user = get_object_or_404(User, pk=user_id)
        
        follow = Follow.objects.filter(follower=request.user, following=target_user).first()
        if follow:
            follow.delete()
            target_profile = UserProfile.objects.get(user=target_user)
            target_profile.followers_count = max(0, target_profile.followers_count - 1)
            target_profile.save()

            user_profile = UserProfile.objects.get(user=request.user)
            user_profile.following_count = max(0, user_profile.following_count - 1)
            user_profile.save()

            return Response({"message": "User unfollowed"}, status=status.HTTP_200_OK)
        return Response({"message": "Not following"}, status=status.HTTP_200_OK)
