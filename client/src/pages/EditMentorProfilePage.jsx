import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { getCatalogOptions } from "@/api/catalogApi";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";


import {
  getMyMentorProfile,
  updateMyMentorProfile,
} from "@/api/mentorApi";

export default function EditMentorProfilePage() {
  const navigate = useNavigate();

  const [description, setDescription] = useState("");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");

  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState([]);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

useEffect(() => {
  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [profileData, optionsData] = await Promise.all([
        getMyMentorProfile(),
        getCatalogOptions(),
      ]);

      const profile = profileData.profile;

      setDescription(profile.description || "");
      setExperience(profile.experience || "");
      setEducation(profile.education || "");
      setHourlyRate(profile.hourlyRate || "");
      setPhone(profile.user?.phone || "");

      setCategories(optionsData.categories || []);
      setSkills(optionsData.skills || []);

      const selectedCategories = (optionsData.categories || [])
        .filter((category) => profile.categories?.includes(category.name))
        .map((category) => category.id);

      const selectedSkills = (optionsData.skills || [])
        .filter((skill) => profile.skills?.includes(skill.name))
        .map((skill) => skill.id);

      setSelectedCategoryIds(selectedCategories);
      setSelectedSkillIds(selectedSkills);
    } catch (err) {
      setError(err.message || "Не вдалося завантажити профіль.");
    } finally {
      setLoading(false);
    }
  };

  loadData();
}, []);

const toggleCategory = (categoryId) => {
  setSelectedCategoryIds((current) =>
    current.includes(categoryId)
      ? current.filter((id) => id !== categoryId)
      : [...current, categoryId]
  );
};

const toggleSkill = (skillId) => {
  setSelectedSkillIds((current) =>
    current.includes(skillId)
      ? current.filter((id) => id !== skillId)
      : [...current, skillId]
  );
};

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await updateMyMentorProfile({
  description,
  experience,
  education,
  hourlyRate,
  phone: phone.trim(),
  categoryIds: selectedCategoryIds,
  skillIds: selectedSkillIds,
});

      setMessage("Профіль наставника оновлено.");
    } catch (err) {
      setError(err.message || "Не вдалося оновити профіль.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl p-6 md:p-8">
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border bg-card p-8">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Завантаження профілю...
          </span>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-6 md:p-8">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Повернутися до кабінету
        </Link>
      </div>

      <section className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">
          Редагування профілю наставника
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Заповніть інформацію, яка буде відображатися в каталозі наставників.
        </p>
      </section>

      {error && (
        <div className="mb-5 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-5 rounded-xl border border-primary/20 bg-primary/10 p-4 text-sm text-foreground">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-border bg-card p-5"
      >
        <div className="space-y-5">
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Опис профілю
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Коротко опишіть, з чим ви можете допомогти менті..."
              className="min-h-[120px] w-full resize-none rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="experience"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Досвід
            </label>
            <textarea
              id="experience"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Опишіть професійний або навчальний досвід..."
              className="min-h-[100px] w-full resize-none rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div className="space-y-2">
      <Label htmlFor="phone">Номер телефону</Label>
       <Input
    id="phone"
    type="tel"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+380..."
         />
      </div>

          <div>
            <label
              htmlFor="education"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Освіта
            </label>
            <input
              id="education"
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="Наприклад: Комп’ютерні науки"
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="hourlyRate"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Вартість консультації, грн/год
            </label>
            <input
              id="hourlyRate"
              type="number"
              min="0"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              placeholder="500"
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Категорії
            </label>
            {categories.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                Категорії ще не додані в систему.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {categories.map((category) => (
                  <label
                    key={category.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted/50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategoryIds.includes(category.id)}
                      onChange={() => toggleCategory(category.id)}
                      className="h-4 w-4"
                    />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Навички
            </label>
            {skills.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                Навички ще не додані в систему.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {skills.map((skill) => (
                  <label
                    key={skill.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted/50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSkillIds.includes(skill.id)}
                      onChange={() => toggleSkill(skill.id)}
                      className="h-4 w-4"
                    />
                    <span>{skill.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted/50"
          >
            Скасувати
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Збереження...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Зберегти зміни
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  );
}