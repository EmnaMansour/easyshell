<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use App\Models\ChatbotLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;

class TicketController extends Controller
{
    /**
     * Liste des tickets pour l'utilisateur connecté
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        $query = Ticket::with(['user', 'messages.user', 'assignedTo']);

        if ($user->isAdmin()) {
            // Admin simple voit tous les tickets (consultation seulement)
        } elseif ($user->isAdminSystem()) {
            // Admin système voit tous les tickets (peut gérer et répondre)
        } elseif ($user->isSupport()) {
            // Support technique voit ses propres tickets
            $query->where('user_id', $user->id);
        }

        $tickets = $query->orderBy('created_at', 'desc')->get();

        // Récupérer tous les admin_systeme pour la sélection dans le formulaire
        $administrators = User::where('role', 'admin_systeme')->get(['id', 'name']);

        return Inertia::render('Support/Index', [
            'tickets' => $tickets,
            'administrators' => $administrators,
            'auth' => [
                'user' => [
                    'id' => $user->id,
                    'username' => $user->username ?? $user->name,
                    'name' => $user->name ?? $user->username,
                    'email' => $user->email,
                    'role' => $user->role ?? 'support',
                    'is_admin' => $user->isAdmin(),
                    'is_admin_system' => $user->isAdminSystem(),
                    'is_support' => $user->isSupport(),
                ]
            ],
            'userPermissions' => [
                'canViewAll' => $user->canViewAllTickets(),
                'canManage' => $user->isAdminSystem(),
                'canCreate' => $user->isSupport(),
                'canRespond' => $user->isAdminSystem(),
                'canOnlyView' => $user->isAdmin() && !$user->isAdminSystem(),
            ],
            'flash' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
        ]);
    }

    /**
     * Affichage d'un ticket spécifique
     */
    public function show(Request $request, Ticket $ticket): Response
    {
        $user = $request->user();

        if (!$user->isAdmin() && !$user->isAdminSystem() && $ticket->user_id !== $user->id) {
            abort(403);
        }

        $ticket->load(['user', 'messages.user', 'assignedTo']);

        return Inertia::render('Support/Show', [
            'ticket' => $ticket,
            'auth' => [
                'user' => [
                    'id' => $user->id,
                    'username' => $user->username ?? $user->name,
                    'name' => $user->name ?? $user->username,
                    'email' => $user->email,
                    'role' => $user->role ?? 'support',
                    'is_admin' => $user->isAdmin(),
                    'is_admin_system' => $user->isAdminSystem(),
                    'is_support' => $user->isSupport(),
                ]
            ],
            'userPermissions' => [
                'canRespond' => $user->isAdminSystem() || ($user->isSupport() && $ticket->user_id === $user->id),
                'canOnlyView' => $user->isAdmin() && !$user->isAdminSystem(),
                'canUpdateStatus' => $user->isAdminSystem(),
            ]
        ]);
    }

    /**
     * Création d'un nouveau ticket (support peut assigner à un admin_systeme)
     */
    public function store(Request $request): RedirectResponse
    {
        if (!$request->user()->isSupport()) {
            abort(403, 'Seul le support technique peut créer des tickets.');
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:5000',
            'priority' => ['required', Rule::in(['low', 'medium', 'high'])],
            'category' => ['required', Rule::in(['general', 'connexion', 'performance', 'access', 'bug', 'feature'])],
            'assigned_to' => 'required|exists:users,id', // sélection de l’admin_systeme
        ]);

        $ticket = Ticket::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'priority' => $validated['priority'],
            'category' => $validated['category'],
            'status' => 'open',
            'user_id' => $request->user()->id,
            'assigned_to' => $validated['assigned_to'],
        ]);

        return redirect()->route('support.index')
                         ->with('success', 'Votre ticket a été créé avec succès.')
                         ->with('ticket', $ticket);
    }

    /**
     * Ajout d'un message à un ticket
     */
    public function storeMessage(Request $request, Ticket $ticket): RedirectResponse
    {
        $user = $request->user();
        $canRespond = $user->isAdminSystem() || ($user->isSupport() && $ticket->user_id === $user->id);

        if (!$canRespond) {
            abort(403, 'Vous n\'êtes pas autorisé à répondre à ce ticket.');
        }

        $validated = $request->validate(['message' => 'required|string|max:2000']);

        TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'message' => $validated['message'],
            'is_admin' => $user->isAdminSystem(),
            'role' => $user->isAdminSystem() ? 'admin_systeme' : 'support',
        ]);

        if ($ticket->status === 'resolved' && $user->isSupport()) {
            $ticket->update(['status' => 'open']);
        }

        return redirect()->route('support.show', $ticket)
                         ->with('success', 'Message envoyé avec succès.');
    }

    /**
     * Mise à jour du statut (admin_systeme seulement)
     */
    public function updateStatus(Request $request, Ticket $ticket): RedirectResponse
    {
        if (!$request->user()->isAdminSystem()) {
            abort(403, 'Seul l\'admin système peut modifier le statut.');
        }

        $validated = $request->validate([
            'status' => ['required', Rule::in(['open', 'in_progress', 'resolved'])],
            'assigned_to' => 'nullable|exists:users,id'
        ]);

        $updateData = ['status' => $validated['status']];
        if ($validated['status'] === 'resolved') $updateData['resolved_at'] = now();
        if (!empty($validated['assigned_to'])) $updateData['assigned_to'] = $validated['assigned_to'];

        $ticket->update($updateData);

        return redirect()->back()->with('success', 'Statut du ticket mis à jour.');
    }

    /**
     * Réponse du chatbot
     */
    public function chatbotResponse(Request $request)
    {
        $message = $request->input('message');
        $userId = $request->user()->id;

        $responseText = $this->generateResponse($message);

        ChatbotLog::create([
            'user_id' => $userId,
            'message' => $message,
            'response' => $responseText,
            'created_at' => now(),
        ]);

        return response()->json([
            'response' => $responseText,
            'suggestions' => $this->getSuggestions($message),
        ]);
    }

    private function generateResponse($message)
    {
        $keywords = [
            'connexion' => 'Pour résoudre un problème de connexion...',
            'performance' => 'Si l\'application est lente...',
            'erreur' => 'En cas d\'erreur système...'
        ];

        foreach ($keywords as $keyword => $response) {
            if (stripos($message, $keyword) !== false) return $response;
        }

        return 'Je peux vous aider avec vos questions techniques...';
    }


    private function getSuggestions($message)
    {
        return [
            'Aide connexion',
            'Rapport de bug',
            'Demande de fonctionnalité'
        ];
    }
}
