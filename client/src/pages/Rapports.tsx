import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Clock, CheckCircle2, PieChart, Activity, AlertCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

export default function Rapports() {
  const { data: dums } = trpc.dums.list.useQuery();
  const { data: organismes } = trpc.organismes.list.useQuery();
  const { data: controlesDoc } = trpc.controlesDocumentaires.list.useQuery();
  const { data: controlesPhys } = trpc.controlesPhysiques.list.useQuery();
  const { data: controlesAnalyse } = trpc.controlesAnalyse.list.useQuery();
  const { data: mises } = trpc.misesEnConformite.list.useQuery();

  const evolutionChartRef = useRef<HTMLCanvasElement>(null);
  const conformiteChartRef = useRef<HTMLCanvasElement>(null);
  const delaisChartRef = useRef<HTMLCanvasElement>(null);
  const nonConformiteChartRef = useRef<HTMLCanvasElement>(null);

  const stats = {
    total: dums?.length || 0,
    enAttente: dums?.filter(d => d.statut === "en_attente").length || 0,
    enCours: dums?.filter(d => d.statut === "affectee" || d.statut === "controle_documentaire" || d.statut === "controle_physique" || d.statut === "controle_analyse").length || 0,
    conformes: dums?.filter(d => d.statut === "conforme").length || 0,
    nonConformes: dums?.filter(d => d.statut === "non_conforme").length || 0,
    tauxConformite: dums && dums.length > 0 ? Math.round((dums.filter(d => d.statut === "conforme").length / dums.length) * 100) : 0,
  };

  // Graphique d'évolution des contrôles dans le temps
  useEffect(() => {
    if (!evolutionChartRef.current || !dums) return;

    const ctx = evolutionChartRef.current.getContext('2d');
    if (!ctx) return;

    // Grouper les DUM par semaine
    const weeklyData = new Map<string, { total: number; conformes: number; nonConformes: number }>();
    
    dums.forEach(dum => {
      const date = new Date(dum.dateReception);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyData.has(weekKey)) {
        weeklyData.set(weekKey, { total: 0, conformes: 0, nonConformes: 0 });
      }
      
      const data = weeklyData.get(weekKey)!;
      data.total++;
      if (dum.statut === "conforme") data.conformes++;
      if (dum.statut === "non_conforme") data.nonConformes++;
    });

    const sortedWeeks = Array.from(weeklyData.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const labels = sortedWeeks.map(([week]) => new Date(week).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }));
    const totals = sortedWeeks.map(([, data]) => data.total);
    const conformes = sortedWeeks.map(([, data]) => data.conformes);
    const nonConformes = sortedWeeks.map(([, data]) => data.nonConformes);

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Total DUM',
            data: totals,
            borderColor: 'rgb(59, 130, 246)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4,
          },
          {
            label: 'Conformes',
            data: conformes,
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            tension: 0.4,
          },
          {
            label: 'Non conformes',
            data: nonConformes,
            borderColor: 'rgb(239, 68, 68)',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: false,
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [dums]);

  // Graphique taux de conformité par organisme
  useEffect(() => {
    if (!conformiteChartRef.current || !organismes || !dums) return;

    const ctx = conformiteChartRef.current.getContext('2d');
    if (!ctx) return;

    const organismeStats = organismes.map(org => {
      const orgDums = dums.filter(d => d.organismeId === org.id);
      const conformes = orgDums.filter(d => d.statut === "conforme").length;
      const total = orgDums.length;
      const taux = total > 0 ? Math.round((conformes / total) * 100) : 0;
      return { nom: org.code, taux, total };
    });

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: organismeStats.map(s => s.nom),
        datasets: [
          {
            label: 'Taux de conformité (%)',
            data: organismeStats.map(s => s.taux),
            backgroundColor: 'rgba(34, 197, 94, 0.6)',
            borderColor: 'rgb(34, 197, 94)',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: (value: any) => value + '%',
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [organismes, dums]);

  // Graphique délais moyens de traitement
  useEffect(() => {
    if (!delaisChartRef.current || !controlesDoc || !controlesPhys || !controlesAnalyse) return;

    const ctx = delaisChartRef.current.getContext('2d');
    if (!ctx) return;

    // Calculer les délais moyens
    const calcDelai = (controles: any[]) => {
      const delais = controles
        .filter(c => c.dateDebut && c.dateFin)
        .map(c => {
          const debut = new Date(c.dateDebut).getTime();
          const fin = new Date(c.dateFin || c.dateRealisation || c.dateResultat).getTime();
          return (fin - debut) / (1000 * 60 * 60 * 24); // en jours
        });
      return delais.length > 0 ? Math.round(delais.reduce((a, b) => a + b, 0) / delais.length) : 0;
    };

    const delaiDoc = calcDelai(controlesDoc);
    const delaiPhys = calcDelai(controlesPhys);
    const delaiAnalyse = calcDelai(controlesAnalyse);

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Contrôle Documentaire', 'Contrôle Physique', 'Analyse Laboratoire'],
        datasets: [
          {
            label: 'Délai moyen (jours)',
            data: [delaiDoc, delaiPhys, delaiAnalyse],
            backgroundColor: [
              'rgba(59, 130, 246, 0.6)',
              'rgba(168, 85, 247, 0.6)',
              'rgba(236, 72, 153, 0.6)',
            ],
            borderColor: [
              'rgb(59, 130, 246)',
              'rgb(168, 85, 247)',
              'rgb(236, 72, 153)',
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: any) => value + ' j',
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [controlesDoc, controlesPhys, controlesAnalyse]);

  // Graphique répartition des non-conformités par type
  useEffect(() => {
    if (!nonConformiteChartRef.current || !mises) return;

    const ctx = nonConformiteChartRef.current.getContext('2d');
    if (!ctx) return;

    // Compter par type
    const typeCounts = new Map<string, number>();
    mises.forEach(mise => {
      const type = mise.typeNonConformite;
      typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
    });

    const sortedTypes = Array.from(typeCounts.entries()).sort((a, b) => b[1] - a[1]);
    const labels = sortedTypes.map(([type]) => type);
    const data = sortedTypes.map(([, count]) => count);

    const colors = [
      'rgba(239, 68, 68, 0.6)',
      'rgba(249, 115, 22, 0.6)',
      'rgba(234, 179, 8, 0.6)',
      'rgba(34, 197, 94, 0.6)',
      'rgba(59, 130, 246, 0.6)',
      'rgba(168, 85, 247, 0.6)',
      'rgba(236, 72, 153, 0.6)',
      'rgba(156, 163, 175, 0.6)',
    ];

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: colors.slice(0, labels.length),
            borderColor: colors.slice(0, labels.length).map(c => c.replace('0.6', '1')),
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
          },
        },
      },
    });

    return () => chart.destroy();
  }, [mises]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Rapports et Statistiques</h1>
        <p className="text-muted-foreground mt-2">
          Tableau de bord analytique avec graphiques interactifs
        </p>
      </div>

      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Total DUM
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Déclarations enregistrées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              En cours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{stats.enCours}</div>
            <p className="text-xs text-muted-foreground mt-1">
              En traitement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Conformes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.conformes}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Validées et libérées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Taux de conformité
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">{stats.tauxConformite}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Sur l'ensemble des DUM
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Graphique d'évolution des contrôles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Évolution des contrôles dans le temps
          </CardTitle>
          <CardDescription>
            Nombre de DUM traitées par semaine avec statuts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ height: '300px' }}>
            <canvas ref={evolutionChartRef}></canvas>
          </div>
        </CardContent>
      </Card>

      {/* Graphiques en 2 colonnes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Taux de conformité par organisme */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              Taux de conformité par organisme
            </CardTitle>
            <CardDescription>
              Performance de chaque organisme de contrôle
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ height: '300px' }}>
              <canvas ref={conformiteChartRef}></canvas>
            </div>
          </CardContent>
        </Card>

        {/* Délais moyens de traitement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Délais moyens de traitement
            </CardTitle>
            <CardDescription>
              Temps moyen par type de contrôle
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ height: '300px' }}>
              <canvas ref={delaisChartRef}></canvas>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Répartition des non-conformités */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Répartition des non-conformités par type
          </CardTitle>
          <CardDescription>
            Distribution des types de non-conformités détectées
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center">
            <div style={{ height: '350px', width: '100%', maxWidth: '600px' }}>
              <canvas ref={nonConformiteChartRef}></canvas>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Répartition par statut (conservée) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            Répartition par statut
          </CardTitle>
          <CardDescription>
            Distribution des DUM selon leur état d'avancement
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span>En attente</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{stats.enAttente}</span>
                <span className="text-sm text-muted-foreground">
                  ({stats.total > 0 ? Math.round((stats.enAttente / stats.total) * 100) : 0}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span>En cours de traitement</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{stats.enCours}</span>
                <span className="text-sm text-muted-foreground">
                  ({stats.total > 0 ? Math.round((stats.enCours / stats.total) * 100) : 0}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Conformes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{stats.conformes}</span>
                <span className="text-sm text-muted-foreground">
                  ({stats.total > 0 ? Math.round((stats.conformes / stats.total) * 100) : 0}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span>Non conformes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{stats.nonConformes}</span>
                <span className="text-sm text-muted-foreground">
                  ({stats.total > 0 ? Math.round((stats.nonConformes / stats.total) * 100) : 0}%)
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance des organismes (conservée) */}
      <Card>
        <CardHeader>
          <CardTitle>Performance des organismes</CardTitle>
          <CardDescription>
            Charge de travail actuelle par organisme de contrôle
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {organismes?.map((org) => (
              <div key={org.id} className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{org.nom}</div>
                  <div className="text-sm text-muted-foreground">{org.code}</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold">{org.chargeActuelle || 0}</div>
                    <div className="text-xs text-muted-foreground">DUM en cours</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
