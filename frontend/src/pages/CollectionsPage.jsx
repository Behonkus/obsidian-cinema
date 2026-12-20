import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FolderHeart, 
  Plus, 
  Trash2, 
  RefreshCw, 
  Film,
  Edit2,
  MoreVertical,
  Palette,
  FileDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PdfExportDialog from "@/components/PdfExportDialog";
import { tr } from "@/lib/i18n";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const COLLECTIONS_KEY = 'obsidian_cinema_collections';
const STORAGE_KEY = 'obsidian_cinema_local_movies';

// Check if running in Electron
const isElectron = () => {
  return typeof window !== 'undefined' && window.electronAPI?.isElectron?.();
};

// Preset colors for collections
const COLORS = [
  { name: tr("Red"), value: "#e11d48" },
  { name: tr("Orange"), value: "#ea580c" },
  { name: tr("Yellow"), value: "#ca8a04" },
  { name: tr("Green"), value: "#16a34a" },
  { name: tr("Teal"), value: "#0d9488" },
  { name: tr("Blue"), value: "#2563eb" },
  { name: tr("Purple"), value: "#9333ea" },
  { name: tr("Pink"), value: "#db2777" },
];

export default function CollectionsPage() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);
  const [deletingCollection, setDeletingCollection] = useState(null);
  const [pdfCollection, setPdfCollection] = useState(null);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newColor, setNewColor] = useState("#e11d48");
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    setLoading(true);
    try {
      if (isElectron()) {
        const saved = localStorage.getItem(COLLECTIONS_KEY);
        setCollections(saved ? JSON.parse(saved) : []);
      } else {
        const response = await axios.get(`${API}/collections`);
        setCollections(response.data);
      }
    } catch (err) {
      console.error("Failed to load collections:", err);
      toast.error(tr("Failed to load collections"));
    } finally {
      setLoading(false);
    }
  };

  const saveLocalCollections = (cols) => {
    setCollections(cols);
    localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(cols));
  };

  const handleCreateCollection = async () => {
    if (!newName.trim()) {
      toast.error(tr("Please enter a collection name"));
      return;
    }

    setIsSaving(true);
    try {
      if (isElectron()) {
        const col = { id: Date.now().toString(), name: newName.trim(), description: newDescription.trim() || null, color: newColor, movie_ids: [], created_at: Date.now() };
        saveLocalCollections([...collections, col]);
        toast.success(tr("Collection created!"));
      } else {
        await axios.post(`${API}/collections`, {
          name: newName.trim(),
          description: newDescription.trim() || null,
          color: newColor,
        }, { withCredentials: true });
        toast.success(tr("Collection created!"));
        loadCollections();
      }
      setNewName("");
      setNewDescription("");
      setNewColor("#e11d48");
      setIsAddDialogOpen(false);
    } catch (err) {
      if (err.response?.status === 403) {
        toast.error(err.response.data.detail, {
          duration: 8000,
          action: {
            label: tr("Upgrade"),
            onClick: () => window.location.href = "/upgrade"
          }
        });
      } else {
        toast.error(tr("Failed to create collection"));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditCollection = async () => {
    if (!editingCollection || !newName.trim()) return;

    setIsSaving(true);
    try {
      if (isElectron()) {
        saveLocalCollections(collections.map(c => c.id === editingCollection.id ? { ...c, name: newName.trim(), description: newDescription.trim() || null, color: newColor } : c));
        toast.success(tr("Collection updated!"));
      } else {
        await axios.put(`${API}/collections/${editingCollection.id}`, {
          name: newName.trim(),
          description: newDescription.trim() || null,
          color: newColor,
        });
        toast.success(tr("Collection updated!"));
        loadCollections();
      }
      setIsEditDialogOpen(false);
      setEditingCollection(null);
    } catch (err) {
      toast.error(tr("Failed to update collection"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCollection = async (id) => {
    try {
      if (isElectron()) {
        saveLocalCollections(collections.filter(c => c.id !== id));
        toast.success(tr("Collection deleted"));
      } else {
        await axios.delete(`${API}/collections/${id}`);
        toast.success(tr("Collection deleted"));
        loadCollections();
      }
    } catch (err) {
      toast.error(tr("Failed to delete collection"));
    }
  };

  const openEditDialog = (collection) => {
    setEditingCollection(collection);
    setNewName(collection.name);
    setNewDescription(collection.description || "");
    setNewColor(collection.color || "#e11d48");
    setIsEditDialogOpen(true);
  };

  const handleViewCollection = (collection) => {
    navigate(`/?collection=${collection.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 lg:p-10" data-testid="collections-page">
      {/* Hero glow effect */}
      <div className="hero-glow-bg" />
      
      {/* Header */}
      <div className="relative z-10 mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <h1 className="text-4xl md:text-5xl font-bold font-[Outfit] tracking-tight text-foreground">
              {tr("Collections")}
            </h1>
            <p className="text-muted-foreground mt-1">
              {tr("Organize your movies into custom playlists")}
            </p>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-primary hover:bg-primary/90 rounded-full px-6 glow-primary"
                data-testid="create-collection-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                {tr("New Collection")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{tr("Create Collection")}</DialogTitle>
                <DialogDescription>
                  {tr("Create a new collection to group your movies together.")}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">{tr("Name")}</Label>
                  <Input
                    id="name"
                    placeholder={tr("e.g., Marvel Movies, Movie Night")}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="mt-1.5"
                    data-testid="collection-name-input"
                  />
                </div>
                <div>
                  <Label htmlFor="description">{tr("Description (optional)")}</Label>
                  <Textarea
                    id="description"
                    placeholder={tr("What's this collection about?")}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="mt-1.5"
                    data-testid="collection-description-input"
                  />
                </div>
                <div>
                  <Label>{tr("Color")}</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {COLORS.map((color) => (
                      <button
                        key={color.value}
                        className={`w-8 h-8 rounded-full transition-transform ${
                          newColor === color.value ? "ring-2 ring-white ring-offset-2 ring-offset-background scale-110" : ""
                        }`}
                        style={{ backgroundColor: color.value }}
                        onClick={() => setNewColor(color.value)}
                        title={color.name}
                        type="button"
                      />
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsAddDialogOpen(false)}>
                  {tr("Cancel")}
                </Button>
                <Button
                  onClick={handleCreateCollection}
                  disabled={isSaving}
                  className="bg-primary hover:bg-primary/90"
                  data-testid="confirm-create-btn"
                >
                  {isSaving ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  {tr("Create")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </motion.div>
      </div>
      
      {/* Collections grid */}
      {collections.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
            <FolderHeart className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {tr("No Collections Yet")}
          </h3>
          <p className="text-muted-foreground max-w-md mb-6">
            {tr("Create your first collection to start organizing your movies.")}
          </p>
          <Button
            className="bg-primary hover:bg-primary/90 rounded-full px-6"
            onClick={() => setIsAddDialogOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            {tr("Create Collection")}
          </Button>
        </motion.div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {collections.map((collection, index) => (
              <motion.div
                key={collection.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className="bg-card border-border hover:border-border/80 transition cursor-pointer group"
                  onClick={() => handleViewCollection(collection)}
                  data-testid={`collection-card-${collection.id}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${collection.color}20` }}
                        >
                          <FolderHeart className="w-5 h-5" style={{ color: collection.color }} />
                        </div>
                        <div>
                          <CardTitle className="text-lg group-hover:text-primary transition-colors">
                            {collection.name}
                          </CardTitle>
                          {collection.description && (
                            <CardDescription className="text-xs line-clamp-1">
                              {collection.description}
                            </CardDescription>
                          )}
                        </div>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem data-testid={`collection-edit-${collection.id}`} onClick={(e) => {
                            e.stopPropagation();
                            openEditDialog(collection);
                          }}>
                            <Edit2 className="w-4 h-4 mr-2" />
                            {tr("Edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem data-testid={`collection-delete-${collection.id}`}
                            className="text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingCollection(collection);
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            {tr("Delete")}
                          </DropdownMenuItem>
                          <DropdownMenuItem data-testid={`collection-pdf-${collection.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              var saved = localStorage.getItem(STORAGE_KEY);
                              var allMovies = saved ? JSON.parse(saved) : [];
                              var ids = new Set(collection.movie_ids || []);
                              var colMovies = allMovies.filter(function(m) { return ids.has(m.id); });
                              setPdfCollection({ name: collection.name, movies: colMovies });
                            }}
                          >
                            <FileDown className="w-4 h-4 mr-2" />
                            {tr("Export PDF")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                      <Film className="w-3 h-3" />
                      {tr('{n} movies', { n: collection.movie_ids?.length || 0 })}
                    </Badge>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
      
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tr("Edit Collection")}</DialogTitle>
            <DialogDescription>
              {tr("Update your collection details.")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">{tr("Name")}</Label>
              <Input
                id="edit-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="edit-description">{tr("Description")}</Label>
              <Textarea
                id="edit-description"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>{tr("Color")}</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {COLORS.map((color) => (
                  <button
                    key={color.value}
                    className={`w-8 h-8 rounded-full transition-transform ${
                      newColor === color.value ? "ring-2 ring-white ring-offset-2 ring-offset-background scale-110" : ""
                    }`}
                    style={{ backgroundColor: color.value }}
                    onClick={() => setNewColor(color.value)}
                    title={color.name}
                    type="button"
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>
              {tr("Cancel")}
            </Button>
            <Button
              onClick={handleEditCollection}
              disabled={isSaving}
              className="bg-primary hover:bg-primary/90"
            >
              {isSaving ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Edit2 className="w-4 h-4 mr-2" />
              )}
              {tr("Save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Collection Confirmation */}
      <AlertDialog open={!!deletingCollection} onOpenChange={(open) => !open && setDeletingCollection(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Delete Collection?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {tr('This will delete the collection "{name}". Movies will not be deleted, only removed from this collection.', { name: deletingCollection?.name || '' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                handleDeleteCollection(deletingCollection?.id);
                setDeletingCollection(null);
              }}
              className="bg-destructive hover:bg-destructive/90"
              data-testid="confirm-delete-collection-btn"
            >
              {tr("Delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* PDF Export Dialog for collection */}
      {pdfCollection && pdfCollection.movies.length > 0 && (
        <PdfExportDialog
          movies={pdfCollection.movies}
          listTitle={pdfCollection.name}
          autoOpen={true}
          onClose={() => setPdfCollection(null)}
          trigger={<span />}
        />
      )}
    </div>
  );
}
