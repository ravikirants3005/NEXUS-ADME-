
"use client";

import type { PredictionResult } from "@/app/actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import Image from "next/image";
import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader as TableHeaderComponent } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PredictionResultsProps {
    result: PredictionResult;
}

const SectionTitle = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <div className={cn("bg-muted text-muted-foreground px-4 py-2 text-sm font-bold", className)}>
        <h4>{children}</h4>
    </div>
);

const PropertyRow = ({ label, value }: { label: React.ReactNode; value: React.ReactNode }) => (
    <TableRow>
        <TableCell className="font-medium pr-2">{label}</TableCell>
        <TableCell className="text-right pl-2">{value}</TableCell>
    </TableRow>
);

const HoverCard = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <Card className={cn("transition-all duration-300 hover:shadow-lg hover:border-primary", className)}>
        {children}
    </Card>
)

export function PredictionResults({ result }: PredictionResultsProps) {
    const { prediction, explanation } = result;

    const radarData = [
        { subject: 'LIPO', A: prediction.radar.lipo, fullMark: 1 },
        { subject: 'SIZE', A: prediction.radar.size, fullMark: 1 },
        { subject: 'POLAR', A: prediction.radar.polar, fullMark: 1 },
        { subject: 'INSOLU', A: prediction.radar.insolu, fullMark: 1 },
        { subject: 'INSATU', A: prediction.radar.insatu, fullMark: 1 },
        { subject: 'FLEX', A: prediction.radar.flex, fullMark: 1 },
    ];
    
    return (
        <div className="space-y-4">
             <Card className="shadow-xl rounded-xl border bg-secondary">
                <CardHeader className="bg-primary-foreground rounded-t-lg">
                    <CardTitle className="font-headline text-2xl text-secondary">{prediction.moleculeName}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                        {/* Left Column */}
                        <div className="lg:col-span-4 space-y-4">
                            <HoverCard className="overflow-hidden">
                                <CardContent className="p-4 flex justify-center items-center">
                                    <Image src={prediction.moleculeImageUrl} alt="Molecule Structure" width={250} height={250} className="rounded-md transition-transform duration-300 ease-in-out hover:scale-110" data-ai-hint="molecule structure" />
                                </CardContent>
                                <CardContent className="p-2 bg-muted">
                                    <p className="text-xs text-center break-all"><b>SMILES:</b> {result.prediction.physicochemicalProperties.formula}</p>
                                </CardContent>
                            </HoverCard>
                        </div>

                        {/* Middle Column */}
                        <div className="lg:col-span-4 flex items-center justify-center">
                            <HoverCard className="w-full h-full">
                                <CardHeader>
                                    <CardTitle className="text-lg text-center">Bioavailability Radar</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={250}>
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                            <defs>
                                                <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.8}/>
                                                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <PolarGrid stroke="hsl(var(--border))" />
                                            <PolarAngleAxis dataKey="subject" stroke="hsl(var(--foreground))" />
                                            <PolarRadiusAxis angle={30} domain={[0, 1]} stroke="hsl(var(--border))"/>
                                            <Radar name={prediction.moleculeName} dataKey="A" stroke="hsl(var(--chart-2))" fill="url(#radarGradient)" fillOpacity={0.6} />
                                            <Tooltip contentStyle={{
                                                backgroundColor: 'hsl(var(--background))',
                                                borderColor: 'hsl(var(--border))',
                                                color: 'hsl(var(--foreground))',
                                                borderRadius: 'var(--radius)',
                                            }}/>
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </HoverCard>
                        </div>
                        
                        {/* Right Column */}
                        <div className="lg:col-span-4 space-y-4">
                           <HoverCard>
                                <SectionTitle>Water Solubility</SectionTitle>
                                <Table>
                                    <TableBody>
                                        <PropertyRow label={<>LogS</>} value={prediction.waterSolubility.logS.toFixed(2)} />
                                        <PropertyRow label={<>Solubility</>} value={prediction.waterSolubility.solubility} />
                                        <PropertyRow label={<>Class</>} value={<Badge variant="secondary">{prediction.waterSolubility.class}</Badge>} />
                                    </TableBody>
                                </Table>
                           </HoverCard>
                           <HoverCard>
                                <SectionTitle>Pharmacokinetics</SectionTitle>
                                <Table>
                                    <TableBody>
                                        <PropertyRow label="GI Absorption" value={<Badge variant={prediction.pharmacokinetics.giAbsorption === 'High' ? 'default' : 'destructive'}>{prediction.pharmacokinetics.giAbsorption}</Badge>} />
                                        <PropertyRow label="BBB Permeant" value={prediction.pharmacokinetics.bbbPermeant ? 'Yes' : 'No'} />
                                        <PropertyRow label="P-gp Substrate" value={prediction.pharmacokinetics.pGpSubstrate ? 'Yes' : 'No'} />
                                        <PropertyRow label="CYP1A2 Inhibitor" value={prediction.pharmacokinetics.cyp1a2Inhibitor ? 'Yes' : 'No'} />
                                        <PropertyRow label="CYP2C19 Inhibitor" value={prediction.pharmacokinetics.cyp2c19Inhibitor ? 'Yes' : 'No'} />
                                        <PropertyRow label="CYP2C9 Inhibitor" value={prediction.pharmacokinetics.cyp2c9Inhibitor ? 'Yes' : 'No'} />
                                        <PropertyRow label="CYP2D6 Inhibitor" value={prediction.pharmacokinetics.cyp2d6Inhibitor ? 'Yes' : 'No'} />
                                        <PropertyRow label="CYP3A4 Inhibitor" value={prediction.pharmacokinetics.cyp3a4Inhibitor ? 'Yes' : 'No'} />
                                        <PropertyRow label="Log Kp (skin permeation)" value={`${prediction.pharmacokinetics.logKp.toFixed(2)} cm/s`} />
                                    </TableBody>
                                </Table>
                           </HoverCard>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <HoverCard>
                            <SectionTitle>Physicochemical Properties</SectionTitle>
                            <Table>
                                <TableBody>
                                    <PropertyRow label="Formula" value={prediction.physicochemicalProperties.formula} />
                                    <PropertyRow label="Molecular Weight" value={`${prediction.physicochemicalProperties.molecularWeight.toFixed(2)} g/mol`} />
                                    <PropertyRow label="Num. Heavy Atoms" value={prediction.physicochemicalProperties.numHeavyAtoms} />
                                    <PropertyRow label="Num. Aromatic Heavy Atoms" value={prediction.physicochemicalProperties.numAromaticHeavyAtoms} />
                                    <PropertyRow label="Fraction Csp3" value={prediction.physicochemicalProperties.fractionCsp3.toFixed(2)} />
                                    <PropertyRow label="Num. Rotatable Bonds" value={prediction.physicochemicalProperties.numRotatableBonds} />
                                    <PropertyRow label="Num. H-Bond Acceptors" value={prediction.physicochemicalProperties.numHbondAcceptors} />
                                    <PropertyRow label="Num. H-Bond Donors" value={prediction.physicochemicalProperties.numHbondDonors} />
                                    <PropertyRow label="Molar Refractivity" value={prediction.physicochemicalProperties.molarRefractivity.toFixed(2)} />
                                    <PropertyRow label="TPSA" value={`${prediction.physicochemicalProperties.tpsa.toFixed(2)} Å²`} />
                                </TableBody>
                            </Table>
                        </HoverCard>
                        <HoverCard>
                            <SectionTitle>Lipophilicity</SectionTitle>
                             <Table>
                                <TableBody>
                                    <PropertyRow label="iLOGP" value={prediction.lipophilicity.iLogP.toFixed(2)} />
                                    <PropertyRow label="XLOGP3" value={prediction.lipophilicity.xLogP3.toFixed(2)} />
                                    <PropertyRow label="WLOGP" value={prediction.lipophilicity.wLogP.toFixed(2)} />
                                    <PropertyRow label="MLOGP" value={prediction.lipophilicity.mLogP.toFixed(2)} />
                                    <PropertyRow label="SILICOS-IT LogP" value={prediction.lipophilicity.silicosItLogP.toFixed(2)} />
                                    <PropertyRow label="Consensus LogP" value={prediction.lipophilicity.consensusLogP.toFixed(2)} />
                                </TableBody>
                            </Table>
                        </HoverCard>
                         <div className="space-y-4">
                            <HoverCard>
                                <SectionTitle>Druglikeness</SectionTitle>
                                <Table>
                                    <TableBody>
                                        <PropertyRow label="Lipinski" value={prediction.druglikeness.lipinski} />
                                        <PropertyRow label="Ghose" value={prediction.druglikeness.ghose} />
                                        <PropertyRow label="Veber" value={prediction.druglikeness.veber} />
                                        <PropertyRow label="Egan" value={prediction.druglikeness.egan} />
                                        <PropertyRow label="Muegge" value={prediction.druglikeness.muegge} />
                                        <PropertyRow label="Bioavailability Score" value={prediction.druglikeness.bioavailabilityScore.toFixed(2)} />
                                    </TableBody>
                                </Table>
                            </HoverCard>
                             <HoverCard>
                                <SectionTitle>Medicinal Chemistry</SectionTitle>
                                <Table>
                                    <TableBody>
                                        <PropertyRow label="PAINS" value={prediction.medicinalChemistry.pains} />
                                        <PropertyRow label="Brenk" value={prediction.medicinalChemistry.brenk} />
                                        <PropertyRow label="Leadlikeness" value={prediction.medicinalChemistry.leadlikeness} />
                                        <PropertyRow label="Synthetic Accessibility" value={prediction.medicinalChemistry.syntheticAccessibility.toFixed(2)} />
                                    </TableBody>
                                </Table>
                            </HoverCard>
                        </div>
                    </div>

                    <HoverCard>
                        <CardHeader>
                            <CardTitle>AI-Generated Explanation (Solubility)</CardTitle>
                        </CardHeader>
                        <CardContent className="text-muted-foreground prose prose-sm max-w-none">
                            <p>{explanation.explanation}</p>
                        </CardContent>
                    </HoverCard>

                </CardContent>
             </Card>
        </div>
    );
}
