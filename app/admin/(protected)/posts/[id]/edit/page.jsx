
import EditPostForm from "./EditPostForm";

export const dynamic = "force-dynamic";

export default function EditPostPage({ params }) {
  return <EditPostForm postId={params.id} />;
}
