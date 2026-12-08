import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { API_URL } from "../api";

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function getHeaders() {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("প্রথমে Admin হিসেবে Login করুন।");
    }

    const token = await user.getIdToken();

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  async function loadCategories() {
    try {
      setLoading(true);
      setError("");

      const headers = await getHeaders();

      const response = await fetch(
        `${API_URL}/api/admin/categories`,
        { headers }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Category load করা যায়নি।");
      }

      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function resetForm() {
    setName("");
    setDescription("");
    setEditingId(null);
  }

  function editCategory(category) {
    setEditingId(category._id);
    setName(category.name || "");
    setDescription(category.description || "");
    setError("");
    setSuccess("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Category name লিখুন।");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const headers = await getHeaders();

      const url = editingId
        ? `${API_URL}/api/admin/categories/${editingId}`
        : `${API_URL}/api/admin/categories`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers,
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Category save করা যায়নি।");
      }

      setSuccess(
        editingId
          ? "Category সফলভাবে Update হয়েছে।"
          : "নতুন Category যোগ হয়েছে।"
      );

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(id) {
    const confirmed = window.confirm(
      "আপনি কি এই Category Delete করতে চান?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const headers = await getHeaders();

      const response = await fetch(
        `${API_URL}/api/admin/categories/${id}`,
        {
          method: "DELETE",
          headers,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "এই Category Delete করা সম্ভব হয়নি।"
        );
      }

      setSuccess("Category Delete হয়েছে।");
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6 text-gray-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Category Management</h2>
          <p className="mt-1 text-sm text-gray-500">
            Pure Enza Mart-এর Product Categories পরিচালনা করুন।
          </p>
        </div>

        <button
          onClick={loadCategories}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">
          {editingId ? "Edit Category" : "Add New Category"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Category Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেমন: Rice, Oil, Ghee"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-amber-500"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Category সম্পর্কে সংক্ষিপ্ত বিবরণ"
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-amber-600 px-6 py-3 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Category"
                : "Add Category"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-300 px-6 py-3 hover:bg-gray-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <h3 className="text-lg font-semibold">
            All Categories ({categories.length})
          </h3>
        </div>

        {loading ? (
          <p className="p-6 text-center text-gray-500">
            Loading Categories...
          </p>
        ) : categories.length === 0 ? (
          <p className="p-8 text-center text-gray-500">
            এখনো কোনো Category যোগ করা হয়নি।
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">Category Name</th>
                  <th className="px-5 py-4">Description</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {categories.map((category, index) => (
                  <tr key={category._id}>
                    <td className="px-5 py-4">{index + 1}</td>

                    <td className="px-5 py-4 font-semibold">
                      {category.name}
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {category.description || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        {category.isActive === false
                          ? "Inactive"
                          : "Active"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => editCategory(category)}
                          className="rounded-md bg-blue-50 px-3 py-2 text-blue-700 hover:bg-blue-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteCategory(category._id)}
                          className="rounded-md bg-red-50 px-3 py-2 text-red-700 hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
