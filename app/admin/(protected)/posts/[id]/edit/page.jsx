
import EditPostForm from "./EditPostForm";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }) {
  const { id } = await params;
  return <EditPostForm postId={id} />;
}
