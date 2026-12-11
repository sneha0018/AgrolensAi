import React, { useState } from 'react';
import { Users, MessageCircle, ThumbsUp, CheckCircle, Send, Filter, TrendingUp, Award, MapPin, ChevronDown, ChevronUp, Plus, ShoppingCart, Percent, Clock, Package } from 'lucide-react';
import { PageHeader } from './PageHeader';
import { useLanguage } from '../contexts/LanguageContext';

interface CommunityPost {
    id: string;
    authorName: string;
    authorBadge: string;
    badgeColor: string;
    location: string;
    crop: string;
    title: string;
    question: string;
    timestamp: string;
    likes: number;
    isSolved: boolean;
    replies: {
        id: string;
        authorName: string;
        isExpert: boolean;
        badge?: string;
        text: string;
        timestamp: string;
        upvotes: number;
    }[];
}

interface FPOPool {
    id: string;
    title: string;
    fpoName: string;
    type: 'Input Buying' | 'Output Selling';
    item: string;
    targetQuantity: string;
    currentCommitted: string;
    percentFulfilled: number;
    retailRate: string;
    fpoRate: string;
    savings: string;
    deadline: string;
    location: string;
    membersJoined: number;
}

const communityPosts: CommunityPost[] = [
    {
        id: 'p1', authorName: 'Ramesh Kumar', authorBadge: 'Master Farmer', badgeColor: '#f59e0b',
        location: 'Ludhiana, Punjab', crop: 'Wheat', title: 'Yellow rust appearing despite preventive spray',
        question: 'Applied Propiconazole 10 days ago but still seeing fresh yellow rust pustules on lower leaves. Is the pathogen resistant? Should I switch to Tebuconazole or is there a better option? Field is 45 DAS, HD-3226 variety.',
        timestamp: '2 hours ago', likes: 34, isSolved: true,
        replies: [
            {
                id: 'r1', authorName: 'Dr. Meera Sharma', isExpert: true, badge: 'ICAR Pathologist',
                text: 'Propiconazole resistance is increasingly common in Puccinia striiformis strains in Punjab. Switch to Tebuconazole 25.9% EC @ 1ml/L. Spray during morning hours (before 10 AM) for better coverage. Ensure 400L spray volume per hectare. Re-spray after 12–15 days if fresh pustules appear.',
                timestamp: '1.5 hours ago', upvotes: 28
            },
            {
                id: 'r2', authorName: 'Harjit Singh', isExpert: false, badge: 'Progressive Farmer',
                text: 'I had the same issue last season. Trifloxystrobin + Tebuconazole combination (Nativo) worked well for me. Applied twice at 15-day intervals.',
                timestamp: '1 hour ago', upvotes: 15
            },
            {
                id: 'r3', authorName: 'Dr. Rajesh Patel', isExpert: true, badge: 'KVK Agronomist',
                text: 'Also check micro-nutrient status. Zinc deficiency predisposes wheat to rust. Foliar spray of ZnSO₄ (0.5%) + Urea (2%) enhances plant resistance alongside fungicide.',
                timestamp: '45 min ago', upvotes: 22
            },
        ]
    },
    {
        id: 'p2', authorName: 'Priya Patel', authorBadge: 'Progressive Farmer', badgeColor: '#3b82f6',
        location: 'Amreli, Gujarat', crop: 'Cotton', title: 'Best organic approach for pink bollworm in Bt Cotton?',
        question: 'Growing Bt Cotton (Bollgard-II) but pink bollworm incidence is increasing every year. Looking for effective organic/biological solutions to supplement Bt technology. Field is 70 DAS.',
        timestamp: '5 hours ago', likes: 48, isSolved: false,
        replies: [
            {
                id: 'r4', authorName: 'Dr. Suresh Goyal', isExpert: true, badge: 'Entomologist',
                text: 'Mating disruption using pheromone traps (PBW Lure @ 5 traps/acre) + Trichogramma chilonis egg parasitoid releases (1.5 lakh eggs/acre, 6 releases at weekly intervals from 45 DAS) is the gold standard biological approach. Also remove and destroy fallen bolls weekly.',
                timestamp: '4 hours ago', upvotes: 35
            },
            {
                id: 'r5', authorName: 'Kiran Devi', isExpert: false, badge: 'Organic Specialist',
                text: 'Neem seed kernel extract (NSKE 5%) spray at square and boll formation stage acts as oviposition deterrent. I combine it with Beauveria bassiana (2g/L) for dual mode of action.',
                timestamp: '3 hours ago', upvotes: 19
            },
        ]
    },
    {
        id: 'p3', authorName: 'Dr. Suresh Nair', authorBadge: 'Verified Agronomist', badgeColor: '#22c55e',
        location: 'Nashik, Maharashtra', crop: 'Soybean', title: 'Soil salinity management — EC 4.2 dS/m',
        question: 'Soil EC is 4.2 dS/m in my soybean field after years of flood irrigation. Crop showing stunted growth and marginal leaf burn. What are the best long-term amendments? Budget is limited.',
        timestamp: '8 hours ago', likes: 62, isSolved: true,
        replies: [
            {
                id: 'r6', authorName: 'Dr. Arun Mishra', isExpert: true, badge: 'Soil Scientist',
                text: 'At EC 4.2, your soil is moderately saline. Immediate steps:\n1. Apply Gypsum (CaSO₄) @ 2.5 tonnes/acre to displace Na⁺ ions\n2. Switch to drip irrigation to prevent salt accumulation in root zone\n3. Use sulphur-coated urea instead of regular urea\n4. Grow a salt-tolerant green manure crop (Dhaincha/Sesbania) in the off-season\n5. Regular leaching irrigation (one heavy irrigation/month) to flush salts below root zone',
                timestamp: '6 hours ago', upvotes: 45
            },
        ]
    },
];

const fpoPools: FPOPool[] = [
    {
        id: 'fpo1', title: 'DAP Bulk Purchase — Rabi 2026', fpoName: 'Kisan Sahayak FPO',
        type: 'Input Buying', item: 'DAP 18-46-0 (50 kg bags)',
        targetQuantity: '500 bags', currentCommitted: '340 bags', percentFulfilled: 68,
        retailRate: '₹1,350/bag', fpoRate: '₹1,180/bag', savings: '₹170/bag',
        deadline: 'Aug 30, 2026', location: 'Amritsar District', membersJoined: 42
    },
    {
        id: 'fpo2', title: 'Wheat MSP Pool — Post Harvest', fpoName: 'Khet Vikas Producer Co.',
        type: 'Output Selling', item: 'Wheat PBW-725 (Grade A)',
        targetQuantity: '200 quintals', currentCommitted: '165 quintals', percentFulfilled: 82,
        retailRate: '₹2,275/qtl (MSP)', fpoRate: '₹2,370/qtl (PACS+FPO)', savings: '₹95/qtl premium',
        deadline: 'Sep 15, 2026', location: 'Karnal District', membersJoined: 28
    },
    {
        id: 'fpo3', title: 'Drip Irrigation Kit — Subsidy Group', fpoName: 'AgriGrow Farmers Collective',
        type: 'Input Buying', item: 'Jain/Netafim Drip Kit (1 acre)',
        targetQuantity: '50 kits', currentCommitted: '18 kits', percentFulfilled: 36,
        retailRate: '₹42,000/kit', fpoRate: '₹18,900/kit (after 55% subsidy)', savings: '₹23,100/kit',
        deadline: 'Oct 10, 2026', location: 'Aurangabad District', membersJoined: 18
    },
];

const CommunityHub: React.FC = () => {
    const { language } = useLanguage();
    const [activeTab, setActiveTab] = useState<'posts' | 'fpo'>('posts');
    const [expandedPost, setExpandedPost] = useState<string | null>('p1');
    const [filter, setFilter] = useState<'all' | 'solved' | 'unsolved'>('all');
    const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
    const [pools, setPools] = useState<FPOPool[]>(fpoPools);
    const [joinedIds, setJoinedIds] = useState<Set<string>>(() => {
        try {
            return new Set(JSON.parse(localStorage.getItem('agrolens_joined_pools') || '[]'));
        } catch {
            return new Set();
        }
    });
    const [joinNotice, setJoinNotice] = useState<string | null>(null);

    const handleJoinPool = (pool: FPOPool) => {
        if (joinedIds.has(pool.id)) return;
        setPools((prev) =>
            prev.map((p) => {
                if (p.id !== pool.id) return p;
                return {
                    ...p,
                    membersJoined: p.membersJoined + 1,
                    percentFulfilled: Math.min(100, p.percentFulfilled + 4),
                };
            })
        );
        const next = new Set(joinedIds);
        next.add(pool.id);
        setJoinedIds(next);
        localStorage.setItem('agrolens_joined_pools', JSON.stringify([...next]));
        setJoinNotice(`You joined “${pool.title}”. ${pool.fpoName} will contact members before ${pool.deadline}.`);
    };

    const filteredPosts = communityPosts.filter(p => {
        if (filter === 'solved') return p.isSolved;
        if (filter === 'unsolved') return !p.isSolved;
        return true;
    });

    const handleLike = (postId: string) => {
        setLikedPosts(prev => {
            const next = new Set(prev);
            if (next.has(postId)) next.delete(postId);
            else next.add(postId);
            return next;
        });
    };

    return (
        <div>
            {/* Header */}
            <PageHeader icon={Users} title="Community Hub" subtitle="Sample Q&A and FPO pools for training — not a live farmer network" gradient="linear-gradient(145deg, #14b8a6, #0d9488)" />
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '0.75rem', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.8125rem', color: '#92400e', lineHeight: 1.5 }}>
                Posts and FPO pools on this page are <strong>demo content</strong> (including Ludhiana wheat rust). They are not live messages from farmers near your GPS.
            </div>

            {/* Stats */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                gap: '0.75rem', marginBottom: '1.25rem'
            }}>
                {[
                    { label: 'Active Topics', value: communityPosts.length, icon: MessageCircle, color: '#14b8a6' },
                    { label: 'Expert Replies', value: communityPosts.reduce((s, p) => s + p.replies.filter(r => r.isExpert).length, 0), icon: Award, color: '#f59e0b' },
                    { label: 'FPO Pools', value: pools.length, icon: ShoppingCart, color: '#8b5cf6' },
                    { label: 'Community Likes', value: communityPosts.reduce((s, p) => s + p.likes, 0), icon: ThumbsUp, color: '#ec4899' },
                ].map((stat, i) => (
                    <div key={i} style={{ background: 'white', borderRadius: '1rem', padding: '0.875rem', border: '1px solid #e2e8f0' }}>
                        <stat.icon style={{ width: 16, height: 16, color: stat.color, marginBottom: '0.375rem' }} />
                        <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>{stat.value}</div>
                        <div style={{ fontSize: '0.5625rem', color: '#94a3b8', fontWeight: 600 }}>{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                {(['posts', 'fpo'] as const).map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)} style={{
                        padding: '0.625rem 1.25rem', borderRadius: '0.75rem', fontWeight: 700, fontSize: '0.8125rem',
                        border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                        background: activeTab === tab ? '#0f172a' : '#f1f5f9',
                        color: activeTab === tab ? 'white' : '#64748b'
                    }}>
                        {tab === 'posts' ? `💬 Q\u0026A Forum (${communityPosts.length})` : `🤝 FPO Pools (${pools.length})`}
                    </button>
                ))}
            </div>

            {/* Posts Tab */}
            {activeTab === 'posts' && (
                <div>
                    {/* Filter */}
                    <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '1rem' }}>
                        {(['all', 'solved', 'unsolved'] as const).map(f => (
                            <button key={f} onClick={() => setFilter(f)} style={{
                                background: filter === f ? '#14b8a6' : '#f1f5f9',
                                color: filter === f ? 'white' : '#64748b',
                                border: 'none', borderRadius: '0.5rem', padding: '0.375rem 0.75rem',
                                cursor: 'pointer', fontSize: '0.6875rem', fontWeight: 700
                            }}>
                                {f === 'all' ? 'All' : f === 'solved' ? '✅ Solved' : '❓ Open'}
                            </button>
                        ))}
                    </div>

                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                        {filteredPosts.map(post => {
                            const isExpanded = expandedPost === post.id;
                            const isLiked = likedPosts.has(post.id);
                            return (
                                <div key={post.id} style={{
                                    background: 'white', borderRadius: '1rem',
                                    border: `1px solid ${post.isSolved ? '#bbf7d0' : '#e2e8f0'}`,
                                    overflow: 'hidden'
                                }}>
                                    <div onClick={() => setExpandedPost(isExpanded ? null : post.id)}
                                        style={{ padding: '1.25rem', cursor: 'pointer' }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{
                                                    width: 36, height: 36, borderRadius: '0.75rem',
                                                    background: `${post.badgeColor}15`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontWeight: 800, fontSize: '0.75rem', color: post.badgeColor
                                                }}>{post.authorName.split(' ').map(n => n[0]).join('')}</div>
                                                <div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                                        <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a' }}>{post.authorName}</span>
                                                        <span style={{
                                                            background: `${post.badgeColor}15`, color: post.badgeColor,
                                                            padding: '0.0625rem 0.5rem', borderRadius: '0.375rem',
                                                            fontSize: '0.5625rem', fontWeight: 700
                                                        }}>{post.authorBadge}</span>
                                                    </div>
                                                    <div style={{ fontSize: '0.625rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <MapPin style={{ width: 10, height: 10 }} /> {post.location} • {post.crop} • {post.timestamp}
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                {post.isSolved && <CheckCircle style={{ width: 18, height: 18, color: '#22c55e' }} />}
                                                {isExpanded ? <ChevronUp style={{ width: 16, height: 16, color: '#94a3b8' }} /> : <ChevronDown style={{ width: 16, height: 16, color: '#94a3b8' }} />}
                                            </div>
                                        </div>
                                        <h4 style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9375rem', marginBottom: '0.25rem' }}>{post.title}</h4>
                                        <p style={{ fontSize: '0.8125rem', color: '#64748b', lineHeight: 1.5, marginBottom: '0.75rem' }}>{post.question}</p>
                                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                            <button onClick={e => { e.stopPropagation(); handleLike(post.id); }} style={{
                                                display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem',
                                                color: isLiked ? '#ec4899' : '#94a3b8', background: 'none', border: 'none',
                                                cursor: 'pointer', fontWeight: isLiked ? 700 : 500
                                            }}>
                                                <ThumbsUp style={{ width: 14, height: 14, fill: isLiked ? '#ec4899' : 'none' }} /> {post.likes + (isLiked ? 1 : 0)}
                                            </button>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: '#94a3b8' }}>
                                                <MessageCircle style={{ width: 14, height: 14 }} /> {post.replies.length} replies
                                            </span>
                                        </div>
                                    </div>

                                    {isExpanded && post.replies.length > 0 && (
                                        <div style={{ borderTop: '1px solid #f1f5f9', padding: '1rem 1.25rem', background: '#fafafa' }}>
                                            {post.replies.map((reply, i) => (
                                                <div key={reply.id} style={{
                                                    background: reply.isExpert ? '#f0fdf4' : '#ffffff',
                                                    borderRadius: '0.75rem', padding: '1rem', marginBottom: '0.5rem',
                                                    border: `1px solid ${reply.isExpert ? '#bbf7d0' : '#f1f5f9'}`,
                                                    borderLeft: reply.isExpert ? '3px solid #22c55e' : '3px solid #e2e8f0'
                                                }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                                            <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: reply.isExpert ? '#16a34a' : '#0f172a' }}>
                                                                {reply.authorName}
                                                            </span>
                                                            {reply.badge && (
                                                                <span style={{
                                                                    background: reply.isExpert ? '#dcfce7' : '#f1f5f9',
                                                                    color: reply.isExpert ? '#16a34a' : '#64748b',
                                                                    padding: '0.0625rem 0.375rem', borderRadius: '0.25rem',
                                                                    fontSize: '0.5rem', fontWeight: 700
                                                                }}>{reply.badge}</span>
                                                            )}
                                                            {reply.isExpert && <CheckCircle style={{ width: 12, height: 12, color: '#3b82f6' }} />}
                                                        </div>
                                                        <span style={{ fontSize: '0.625rem', color: '#94a3b8' }}>{reply.timestamp}</span>
                                                    </div>
                                                    <p style={{ fontSize: '0.8125rem', color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{reply.text}</p>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem' }}>
                                                        <TrendingUp style={{ width: 12, height: 12, color: '#22c55e' }} />
                                                        <span style={{ fontSize: '0.6875rem', color: '#64748b' }}>{reply.upvotes} found helpful</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* FPO Tab */}
            {activeTab === 'fpo' && (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {joinNotice && (
                        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.75rem', padding: '0.75rem 1rem', color: '#166534', fontSize: '0.8125rem', fontWeight: 600 }}>
                            {joinNotice}
                        </div>
                    )}
                    {pools.map(pool => {
                        const alreadyJoined = joinedIds.has(pool.id);
                        return (
                        <div key={pool.id} style={{
                            background: 'white', borderRadius: '1rem', padding: '1.25rem',
                            border: '1px solid #e2e8f0', borderLeft: pool.type === 'Input Buying' ? '4px solid #8b5cf6' : '4px solid #22c55e'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                <div>
                                    <span style={{
                                        background: pool.type === 'Input Buying' ? '#f5f3ff' : '#f0fdf4',
                                        color: pool.type === 'Input Buying' ? '#7c3aed' : '#16a34a',
                                        padding: '0.125rem 0.5rem', borderRadius: '0.375rem',
                                        fontSize: '0.5625rem', fontWeight: 800
                                    }}>{pool.type === 'Input Buying' ? '🛒 Buying Pool' : '📦 Selling Pool'}</span>
                                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9375rem', marginTop: '0.375rem' }}>{pool.title}</div>
                                    <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>
                                        {pool.fpoName} • {pool.location}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.625rem', color: '#94a3b8' }}>Deadline</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0f172a' }}>{pool.deadline}</div>
                                </div>
                            </div>

                            {/* Item and pricing */}
                            <div style={{
                                background: '#f8fafc', borderRadius: '0.75rem', padding: '0.75rem',
                                marginBottom: '0.75rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem'
                            }}>
                                <div>
                                    <div style={{ fontSize: '0.5rem', color: '#94a3b8', fontWeight: 600 }}>Item</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0f172a' }}>{pool.item}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.5rem', color: '#94a3b8', fontWeight: 600 }}>Market Rate</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textDecoration: 'line-through' }}>{pool.retailRate}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.5rem', color: '#16a34a', fontWeight: 600 }}>FPO Rate</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#16a34a' }}>{pool.fpoRate}</div>
                                </div>
                            </div>

                            {/* Savings */}
                            <div style={{
                                background: '#f0fdf4', borderRadius: '0.5rem', padding: '0.5rem 0.75rem',
                                border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '0.375rem',
                                marginBottom: '0.75rem'
                            }}>
                                <Percent style={{ width: 14, height: 14, color: '#16a34a' }} />
                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534' }}>Your Savings: {pool.savings}</span>
                            </div>

                            {/* Progress */}
                            <div style={{ marginBottom: '0.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                    <span style={{ fontSize: '0.625rem', color: '#64748b' }}>
                                        {pool.currentCommitted} / {pool.targetQuantity} committed
                                    </span>
                                    <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: pool.percentFulfilled > 60 ? '#16a34a' : '#f59e0b' }}>
                                        {pool.percentFulfilled}%
                                    </span>
                                </div>
                                <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                                    <div style={{
                                        height: '100%', borderRadius: 4,
                                        width: `${pool.percentFulfilled}%`,
                                        background: pool.percentFulfilled > 60
                                            ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                                            : 'linear-gradient(90deg, #f59e0b, #d97706)',
                                        transition: 'width 0.8s ease'
                                    }} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.625rem', color: '#94a3b8' }}>
                                    <Users style={{ width: 12, height: 12, display: 'inline', verticalAlign: 'middle', marginRight: 3 }} />
                                    {pool.membersJoined} farmers joined
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleJoinPool(pool)}
                                    disabled={alreadyJoined}
                                    style={{
                                    background: alreadyJoined ? '#d1fae5' : 'linear-gradient(135deg, #14b8a6, #0d9488)',
                                    color: alreadyJoined ? '#047857' : 'white',
                                    border: alreadyJoined ? '1px solid #6ee7b7' : 'none', padding: '0.5rem 1rem', borderRadius: '0.5rem',
                                    fontWeight: 700, fontSize: '0.75rem', cursor: alreadyJoined ? 'default' : 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '0.375rem'
                                }}>
                                    {alreadyJoined ? <><CheckCircle style={{ width: 14, height: 14 }} /> Joined</> : <><Plus style={{ width: 14, height: 14 }} /> Join Pool</>}
                                </button>
                            </div>
                        </div>
                    );
                    })}
                </div>
            )}
        </div>
    );
};

export default CommunityHub;
